import {
  createHash,
  createPublicKey,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
  verify as cryptoVerify,
} from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { cookies } from "next/headers";

const scryptAsync = promisify(scrypt);

export const SESSION_COOKIE = "postkore_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export interface AuthUser {
  id: string;
  username: string | null;
  displayUsername: string | null;
  email: string;
  passwordHash: string | null;
  emailVerified: boolean;
  googleSubject: string | null;
  termsAcceptedAt: string | null;
  intendedPlan: string | null;
  verifyTokenHash: string | null;
  verifyTokenExpiresAt: number | null;
  resetTokenHash: string | null;
  resetTokenExpiresAt: number | null;
  createdAt: string;
}

interface AuthSession {
  tokenHash: string;
  userId: string;
  expiresAt: number;
  createdAt: string;
}

interface AuthDb {
  users: AuthUser[];
  sessions: AuthSession[];
}

function dbFilePath(): string {
  return path.resolve(
    process.cwd(),
    process.env.AUTH_DATA_FILE ?? ".auth-data/db.json",
  );
}

async function readDb(): Promise<AuthDb> {
  try {
    const raw = await fs.readFile(dbFilePath(), "utf-8");
    const parsed = JSON.parse(raw) as Partial<AuthDb>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return { users: [], sessions: [] };
  }
}

async function writeDb(db: AuthDb): Promise<void> {
  const file = dbFilePath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(db, null, 2), { mode: 0o600 });
}

let writeQueue: Promise<unknown> = Promise.resolve();

function updateDb<T>(mutator: (db: AuthDb) => T): Promise<T> {
  const run = writeQueue.then(async () => {
    const db = await readDb();
    const result = mutator(db);
    await writeDb(db);
    return result;
  });
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt:${salt.toString("hex")}:${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  const derived = (await scryptAsync(password, salt, expected.length)) as Buffer;
  return (
    derived.length === expected.length &&
    timingSafeEqual(derived, expected)
  );
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateToken(): string {
  return randomBytes(32).toString("base64url");
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);
  return aBuffer.length === bBuffer.length && timingSafeEqual(aBuffer, bBuffer);
}

export function requireEmailVerificationEnabled(): boolean {
  return (
    process.env.AUTH_REQUIRE_EMAIL_VERIFICATION === "true" ||
    Boolean(process.env.RESEND_API_KEY && process.env.AUTH_EMAIL_FROM)
  );
}

export function getAppBaseUrl(origin?: string): string {
  const configured = process.env.AUTH_APP_URL?.replace(/\/$/, "");
  if (configured) return configured;
  return origin ?? "http://localhost:3000";
}

export async function sendAuthEmail(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.AUTH_EMAIL_FROM;
  if (!apiKey || !from) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// In-memory fixed-window rate limiter (single-instance; swap for a shared
// store such as Upstash/Redis when deployed at scale).
type RateBucket = { count: number; resetAt: number };
const rateLimitStore = (
  globalThis as { __postkoreRateLimits?: Map<string, RateBucket> }
).__postkoreRateLimits ??= new Map<string, RateBucket>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const bucket = rateLimitStore.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

export async function createEmailUser(input: {
  username: string;
  displayUsername: string;
  email: string;
  passwordHash: string;
  emailVerified: boolean;
  plan: string | null;
}): Promise<{ user: AuthUser } | { conflict: "email" | "username" }> {
  return updateDb((db) => {
    if (db.users.some((user) => user.email === input.email)) {
      return { conflict: "email" as const };
    }
    if (db.users.some((user) => user.username === input.username)) {
      return { conflict: "username" as const };
    }
    const user: AuthUser = {
      id: randomUUID(),
      username: input.username,
      displayUsername: input.displayUsername,
      email: input.email,
      passwordHash: input.passwordHash,
      emailVerified: input.emailVerified,
      googleSubject: null,
      termsAcceptedAt: new Date().toISOString(),
      intendedPlan: input.plan,
      verifyTokenHash: null,
      verifyTokenExpiresAt: null,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return { user };
  });
}

export async function findUserByEmail(
  email: string,
): Promise<AuthUser | null> {
  const db = await readDb();
  return db.users.find((user) => user.email === email) ?? null;
}

export async function findUserByUsername(
  canonicalUsername: string,
): Promise<AuthUser | null> {
  const db = await readDb();
  return db.users.find((user) => user.username === canonicalUsername) ?? null;
}

export async function issueEmailToken(
  userId: string,
  kind: "verify" | "reset",
): Promise<string | null> {
  const raw = generateToken();
  const expiresAt = Date.now() + (kind === "verify" ? 24 : 1) * 60 * 60 * 1000;
  const issued = await updateDb((db) => {
    const user = db.users.find((entry) => entry.id === userId);
    if (!user) return false;
    if (kind === "verify") {
      user.verifyTokenHash = hashToken(raw);
      user.verifyTokenExpiresAt = expiresAt;
    } else {
      user.resetTokenHash = hashToken(raw);
      user.resetTokenExpiresAt = expiresAt;
    }
    return true;
  });
  return issued ? raw : null;
}

export async function consumeVerifyToken(raw: string): Promise<boolean> {
  const hashed = hashToken(raw);
  return updateDb((db) => {
    const user = db.users.find(
      (entry) =>
        entry.verifyTokenHash !== null &&
        timingSafeStringEqual(entry.verifyTokenHash, hashed) &&
        entry.verifyTokenExpiresAt !== null &&
        entry.verifyTokenExpiresAt > Date.now(),
    );
    if (!user) return false;
    user.emailVerified = true;
    user.verifyTokenHash = null;
    user.verifyTokenExpiresAt = null;
    return true;
  });
}

export async function consumeResetToken(
  raw: string,
  newPasswordHash: string,
): Promise<boolean> {
  const hashed = hashToken(raw);
  return updateDb((db) => {
    const user = db.users.find(
      (entry) =>
        entry.resetTokenHash !== null &&
        timingSafeStringEqual(entry.resetTokenHash, hashed) &&
        entry.resetTokenExpiresAt !== null &&
        entry.resetTokenExpiresAt > Date.now(),
    );
    if (!user) return false;
    user.passwordHash = newPasswordHash;
    user.resetTokenHash = null;
    user.resetTokenExpiresAt = null;
    db.sessions = db.sessions.filter((session) => session.userId !== user.id);
    return true;
  });
}

export async function updateUsername(
  userId: string,
  canonicalUsername: string,
  displayUsername: string,
  termsAccepted: boolean,
  plan: string | null,
): Promise<{ ok: true } | { ok: false; conflict: boolean }> {
  return updateDb((db) => {
    const user = db.users.find((entry) => entry.id === userId);
    if (!user) return { ok: false as const, conflict: false };
    const taken = db.users.some(
      (entry) =>
        entry.id !== userId && entry.username === canonicalUsername,
    );
    if (taken) return { ok: false as const, conflict: true };
    user.username = canonicalUsername;
    user.displayUsername = displayUsername;
    if (termsAccepted && !user.termsAcceptedAt) {
      user.termsAcceptedAt = new Date().toISOString();
    }
    if (plan) user.intendedPlan = plan;
    return { ok: true as const };
  });
}

export async function upsertGoogleUser(input: {
  subject: string;
  email: string;
  plan: string | null;
}): Promise<{ user: AuthUser } | { error: "account_link_required" }> {
  return updateDb((db) => {
    const bySubject = db.users.find(
      (user) => user.googleSubject === input.subject,
    );
    if (bySubject) return { user: bySubject };

    const byEmail = db.users.find((user) => user.email === input.email);
    if (byEmail) {
      // Only auto-link when PostKore's stored email is verified too
      // (Google's email_verified is checked by the caller).
      if (!byEmail.emailVerified) {
        return { error: "account_link_required" as const };
      }
      byEmail.googleSubject = input.subject;
      if (input.plan) byEmail.intendedPlan = input.plan;
      return { user: byEmail };
    }

    const user: AuthUser = {
      id: randomUUID(),
      username: null,
      displayUsername: null,
      email: input.email,
      passwordHash: null,
      emailVerified: true,
      googleSubject: input.subject,
      termsAcceptedAt: null,
      intendedPlan: input.plan,
      verifyTokenHash: null,
      verifyTokenExpiresAt: null,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return { user };
  });
}

export async function createSession(userId: string): Promise<string> {
  const raw = generateToken();
  await updateDb((db) => {
    db.sessions.push({
      tokenHash: hashToken(raw),
      userId,
      expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
      createdAt: new Date().toISOString(),
    });
  });
  return raw;
}

export async function deleteSession(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const hashed = hashToken(rawToken);
  await updateDb((db) => {
    db.sessions = db.sessions.filter(
      (session) => session.tokenHash !== hashed,
    );
  });
}

export async function setSessionCookie(rawToken: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const hashed = hashToken(raw);
  const db = await readDb();
  const session = db.sessions.find(
    (entry) =>
      timingSafeStringEqual(entry.tokenHash, hashed) &&
      entry.expiresAt > Date.now(),
  );
  if (!session) return null;
  return db.users.find((user) => user.id === session.userId) ?? null;
}

// ---- Google OIDC ----

export function getGoogleConfig(origin: string): {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
} | null {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI ?? `${origin}/auth/callback/google`;
  return { clientId, clientSecret, redirectUri };
}

export async function exchangeGoogleCode(input: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
}): Promise<string | null> {
  const config = getGoogleConfig(new URL(input.redirectUri).origin);
  if (!config) return null;
  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: input.code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: input.redirectUri,
        grant_type: "authorization_code",
        code_verifier: input.codeVerifier,
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { id_token?: string };
    return data.id_token ?? null;
  } catch {
    return null;
  }
}

export interface GoogleClaims {
  sub: string;
  email: string;
  email_verified: boolean;
  nonce?: string;
}

type JwkWithKid = JsonWebKey & { kid?: string };

let jwksCache: { keys: JwkWithKid[]; fetchedAt: number } | null = null;

export async function verifyGoogleIdToken(
  idToken: string,
  expectedNonce: string,
  clientId: string,
): Promise<GoogleClaims> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("invalid_id_token");
  const [headerPart, payloadPart, signaturePart] = parts;

  const header = JSON.parse(
    Buffer.from(headerPart, "base64url").toString("utf-8"),
  ) as { kid?: string; alg?: string };
  const claims = JSON.parse(
    Buffer.from(payloadPart, "base64url").toString("utf-8"),
  ) as GoogleClaims & { iss?: string; aud?: string; exp?: number };

  if (!header.kid || header.alg !== "RS256") {
    throw new Error("invalid_id_token");
  }
  if (
    claims.iss !== "https://accounts.google.com" &&
    claims.iss !== "accounts.google.com"
  ) {
    throw new Error("invalid_id_token");
  }
  if (claims.aud !== clientId) throw new Error("invalid_id_token");
  if (!claims.exp || claims.exp * 1000 <= Date.now()) {
    throw new Error("invalid_id_token");
  }
  if (claims.nonce !== expectedNonce) throw new Error("invalid_id_token");

  if (!jwksCache || Date.now() - jwksCache.fetchedAt > 60 * 60 * 1000) {
    const response = await fetch("https://www.googleapis.com/oauth2/v3/certs");
    if (!response.ok) throw new Error("invalid_id_token");
    const data = (await response.json()) as { keys: JwkWithKid[] };
    jwksCache = { keys: data.keys, fetchedAt: Date.now() };
  }
  const jwk = jwksCache.keys.find((key) => key.kid === header.kid);
  if (!jwk) throw new Error("invalid_id_token");

  const publicKey = createPublicKey({ key: jwk, format: "jwk" });
  const verified = cryptoVerify(
    "RSA-SHA256",
    Buffer.from(`${headerPart}.${payloadPart}`),
    publicKey,
    Buffer.from(signaturePart, "base64url"),
  );
  if (!verified) throw new Error("invalid_id_token");

  return {
    sub: claims.sub,
    email: claims.email.toLowerCase(),
    email_verified: claims.email_verified === true,
    nonce: claims.nonce,
  };
}
