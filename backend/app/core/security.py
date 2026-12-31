from __future__ import annotations

import asyncio
import json
import threading
import time
import urllib.request
from dataclasses import dataclass
from typing import Any

import httpx
import jwt
from fastapi import Depends, Request
from jwt.algorithms import ECAlgorithm, RSAAlgorithm

from app.core.config import Settings
from app.core.errors import unauthorized

_JWKS_CACHE: dict[str, Any] = {}
_JWKS_CACHE_EXPIRES = 0.0
_JWKS_LOCK = threading.Lock()


def _fetch_jwks_keys(jwks_url: str) -> dict[str, Any]:
    """Fetch and build signing keys by kid. Network call; run in a thread."""
    with urllib.request.urlopen(jwks_url, timeout=5) as response:
        payload = json.loads(response.read().decode("utf-8"))
    keys: dict[str, Any] = {}
    for jwk in payload.get("keys", []):
        kid = jwk.get("kid")
        if not kid:
            continue
        try:
            if jwk.get("kty") == "EC":
                keys[kid] = ECAlgorithm.from_jwk_data(jwk)
            elif jwk.get("kty") == "RSA":
                keys[kid] = RSAAlgorithm.from_jwk_data(jwk)
        except Exception:
            continue
    return keys


def _cached_signing_key(kid: str | None) -> Any:
    if kid is None or time.monotonic() >= _JWKS_CACHE_EXPIRES:
        return None
    return _JWKS_CACHE.get(kid)


@dataclass(frozen=True)
class AuthenticatedUser:
    id: str
    email: str | None = None


def _get_signing_key(token: str, settings: Settings) -> Any:
    global _JWKS_CACHE_EXPIRES
    if settings.supabase_jwks_url or settings.supabase_url:
        header = jwt.get_unverified_header(token)
        kid = header.get("kid")
        cached = _cached_signing_key(kid)
        if cached is not None:
            return cached
        fetched = _fetch_jwks_keys(settings.jwks_url)
        with _JWKS_LOCK:
            _JWKS_CACHE.update(fetched)
            _JWKS_CACHE_EXPIRES = time.monotonic() + 600
        key = _JWKS_CACHE.get(kid) if kid else None
        if key is None:
            key = next(iter(fetched.values()), None)
        if key is None:
            raise unauthorized("Authentication is not configured.")
        return key
    if settings.supabase_jwt_secret:
        return settings.supabase_jwt_secret
    raise unauthorized("Authentication is not configured.")


def verify_supabase_token(token: str, settings: Settings) -> AuthenticatedUser:
    if not token:
        raise unauthorized()
    try:
        signing_key = _get_signing_key(token, settings)
        header = jwt.get_unverified_header(token)
        algorithms = [str(header.get("alg", "ES256"))]
        claims = jwt.decode(
            token,
            signing_key,
            algorithms=algorithms,
            audience=settings.supabase_jwt_audience or None,
            issuer=settings.jwt_issuer or None,
            options={"require": ["exp", "sub"]},
        )
    except Exception as exc:
        raise unauthorized("Invalid or expired authentication token.") from exc

    user_id = str(claims.get("sub", ""))
    if not user_id:
        raise unauthorized("Invalid authentication token.")
    email = claims.get("email")
    return AuthenticatedUser(id=user_id, email=str(email) if email else None)


async def get_current_user(request: Request) -> AuthenticatedUser:
    settings: Settings = request.app.state.settings
    override = getattr(request.app.state, "auth_verifier", None)
    authorization = request.headers.get("Authorization", "")
    if override is not None:
        user: Any = override(authorization)
        if user is None:
            raise unauthorized()
        if not isinstance(user, AuthenticatedUser):
            raise unauthorized()
        return user
    if not authorization.startswith("Bearer "):
        raise unauthorized()
    token = authorization.removeprefix("Bearer ").strip()
    # JWKS cache misses fetch over the network; keep that off the event loop.
    return await asyncio.to_thread(verify_supabase_token, token, settings)


def current_user_dependency() -> Any:
    return Depends(get_current_user)


def build_test_token(settings: Settings, user_id: str, email: str | None = None) -> str:
    """Create a local HS256 token for tests when a development secret is set."""
    if not settings.supabase_jwt_secret:
        raise RuntimeError("SUPABASE_JWT_SECRET is required to mint a test token")
    payload: dict[str, Any] = {
        "sub": user_id,
        "exp": int(time.time()) + 3600,
        "iat": int(time.time()),
    }
    if email:
        payload["email"] = email
    if settings.jwt_issuer:
        payload["iss"] = settings.jwt_issuer
    if settings.supabase_jwt_audience:
        payload["aud"] = settings.supabase_jwt_audience
    return jwt.encode(payload, settings.supabase_jwt_secret, algorithm="HS256")


async def fetch_jwks(settings: Settings) -> dict[str, Any]:
    if not settings.jwks_url:
        return {}
    async with httpx.AsyncClient(timeout=5) as client:
        response = await client.get(settings.jwks_url)
        response.raise_for_status()
        data: dict[str, Any] = response.json()
        return data
