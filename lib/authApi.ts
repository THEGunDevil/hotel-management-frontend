import { BASE } from "./http";

export class AuthApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "AuthApiError";
  }
}

type AuthResult = { user?: { role?: string }; role?: string };

async function post(path: string, body: unknown): Promise<AuthResult> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: "POST",
      credentials: "include", // httpOnly cookie নেওয়ার জন্য
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthApiError("Can't reach the server. Check your connection.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      res.status === 401
        ? "Wrong email/phone or password." // কোনটা ভুল তা বলা হয় না
        : res.status === 429
          ? "Too many attempts. Please wait a minute and try again."
          : (data.error as string) || "Something went wrong. Please try again.";
    throw new AuthApiError(message, res.status);
  }
  return data as AuthResult;
}

export const loginRequest = (v: { identifier: string; password: string }) =>
  post("/auth/login", v);

export const registerRequest = (v: {
  name: string;
  phone: string;
  email: string;
  password: string;
}) => post("/auth/register", v);