from __future__ import annotations

import threading
from dataclasses import dataclass
from typing import Any

import httpx
import jwt
from fastapi import Depends, Request
from jwt import PyJWKClient

from app.core.config import Settings
from app.core.errors import unauthorized

_JWK_CLIENTS: dict[str, PyJWKClient] = {}
_JWK_LOCK = threading.Lock()


def _jwks_client(jwks_url: str) -> PyJWKClient:
    with _JWK_LOCK:
        client = _JWK_CLIENTS.get(jwks_url)
        if client is None:
            client = PyJWKClient(jwks_url, cache_keys=True)
            _JWK_CLIENTS[jwks_url] = client
        return client


@dataclass(frozen=True)
class AuthenticatedUser:
    id: str
    email: str | None = None


def _get_signing_key(token: str, settings: Settings) -> Any:
    if settings.supabase_jwks_url or settings.supabase_url:
        # Cached client: signing keys are reused across requests instead
        # of a network fetch per request. Called on the event loop only.
        with _JWK_LOCK:
            key = _jwks_client(settings.jwks_url).get_signing_key_from_jwt(token)
        return key.key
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
    return verify_supabase_token(token, settings)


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
