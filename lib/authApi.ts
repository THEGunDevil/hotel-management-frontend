import { BASE } from "./http";

export class AuthApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

export interface UserProfile {
  id: string;
  user_name: string;
  email: string;
  phone: string;
  address?: string;
  role: "guest" | "staff" | "admin";
  email_verified?: boolean;
  phone_verified?: boolean;
  created_at?: string;
}

export type AuthResult = {
  user?: Partial<UserProfile>;
  role?: string;
  message?: string;
};

async function send<T>(
  method: "GET" | "POST" | "PUT" | "PATCH",
  path: string,
  body?: unknown,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      credentials: "include",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new AuthApiError("Can't reach the server. Check your connection.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      res.status === 401
        ? "Wrong email/phone or password."
        : res.status === 429
          ? "Too many attempts. Please wait a minute and try again."
          : (data.error as string) || "Something went wrong. Please try again.";
    throw new AuthApiError(message, res.status);
  }

  return data as T;
}

export const loginRequest = (v: { identifier: string; password: string }) =>
  send<AuthResult>("POST", "/auth/login", v);

export const registerRequest = (v: {
  user_name: string;
  phone: string;
  email: string;
  password: string;
}) => send<AuthResult>("POST", "/auth/register", v);

export const fetchCurrentUser = async (): Promise<UserProfile> => {
  const res = await send<UserProfile | { user: UserProfile }>(
    "GET",
    "/user/me"
  );

  return "user" in res && res.user
    ? res.user
    : (res as UserProfile);
};
export const updateProfileRequest = (v: {
  user_name: string;
  phone: string;
  address: string;
}) => send<UserProfile>("PUT", "/auth/profile", v);

export const changePasswordRequest = (v: {
  current_password: string;
  new_password: string;
}) => send<{ message?: string }>("PUT", "/auth/password", v);

export const logoutRequest = () => send<void>("POST", "/auth/logout");

export type OtpChannel = "email" | "phone";

export const sendOtp = (channel: OtpChannel) =>
  send<{ message?: string }>("POST", "/otp/send", { channel });

export const verifyOtp = (v: { channel: OtpChannel; code: string }) =>
  send<{ message?: string }>("POST", "/otp/verify", v);

export const isVerified = (u: {
  email_verified?: boolean;
  phone_verified?: boolean;
}) => Boolean(u.email_verified || u.phone_verified);