export const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "root",
  "system",
  "support",
  "help",
  "postkore",
  "login",
  "logout",
  "signup",
  "register",
  "signin",
  "onboarding",
  "settings",
  "profile",
  "account",
  "dashboard",
  "app",
  "api",
  "auth",
  "oauth",
  "pricing",
  "faq",
  "terms",
  "privacy",
  "security",
  "status",
  "about",
  "blog",
  "docs",
  "null",
  "undefined",
  "me",
]);

export function canonicalUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function validateUsername(value: string): {
  canonical: string;
  error?: string;
} {
  const canonical = canonicalUsername(value);
  if (canonical.length < 3 || canonical.length > 20) {
    return { canonical, error: "Use 3 to 20 characters." };
  }
  if (
    !/^[a-z0-9_]+$/.test(canonical) ||
    !/^[a-z0-9]/.test(canonical) ||
    !/[a-z0-9]$/.test(canonical)
  ) {
    return {
      canonical,
      error:
        "Use letters, numbers, and underscores, starting and ending with a letter or number.",
    };
  }
  if (RESERVED_USERNAMES.has(canonical)) {
    return { canonical, error: "That username is reserved." };
  }
  return { canonical };
}

export function validateEmailAddress(email: string): string | undefined {
  if (!email.trim()) return "Enter your email.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Enter a valid email address.";
  }
  return undefined;
}

export interface PasswordCheck {
  id: "length" | "number" | "special";
  label: string;
  met: boolean;
}

export function passwordChecks(password: string): PasswordCheck[] {
  return [
    {
      id: "length",
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      id: "number",
      label: "At least one number (0-9)",
      met: /\d/.test(password),
    },
    {
      id: "special",
      label: "At least one special character",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function validatePassword(password: string): string | undefined {
  if (!password) return "Enter a password.";
  if (passwordChecks(password).some((check) => !check.met)) {
    return "Password must include at least 8 characters, one number, and one special character.";
  }
  return undefined;
}

const VALID_PLANS = ["starter", "creator", "pro"] as const;
export type PlanId = (typeof VALID_PLANS)[number];

export function validatePlan(plan: string | null | undefined): PlanId | null {
  if (!plan) return null;
  return (VALID_PLANS as readonly string[]).includes(plan)
    ? (plan as PlanId)
    : null;
}

export function validateNextPath(
  next: string | null | undefined,
): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  if (next.includes("\\")) return null;
  if (/[\u0000-\u001f\u007f]/.test(next)) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(next)) return null;
  return next;
}
