import { cookies } from "next/headers";
import { getAuthSecret } from "./env";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
  type AdminSessionPayload,
} from "./session-token";

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token, secret);
}

export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function setAdminSessionCookie(user: {
  id: number;
  email: string;
  name: string;
}): Promise<void> {
  const secret = getAuthSecret();
  const token = await signSessionToken(
    {
      userId: user.id,
      email: user.email,
      name: user.name,
    },
    secret
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
