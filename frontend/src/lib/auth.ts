// Provider-independent authentication boundary (see docs/03 §5).
// The UI talks only to these functions; swapping the stub below for
// Supabase Auth later must not require UI changes.

export type AuthResult = { ok: true } | { ok: false; message: string };

const NOT_CONNECTED_MESSAGE =
  "Authentication is not connected yet. Check back soon.";

export async function signIn(_input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  return { ok: false, message: NOT_CONNECTED_MESSAGE };
}

export async function signUp(_input: {
  email: string;
  password: string;
  plan?: string;
}): Promise<AuthResult> {
  return { ok: false, message: NOT_CONNECTED_MESSAGE };
}
