import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./db";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me");

export function isConfiguredAdmin(email: string) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail) && adminEmail === email.trim().toLowerCase();
}

export async function authenticateUser(email: string, password: string, adminOnly = false) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { ok: false as const, status: 401 as const, error: "Email or password is incorrect" };
  }

  const role = isConfiguredAdmin(email) && user.role !== "ADMIN"
    ? (await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } })).role
    : user.role;
  if (adminOnly && role !== "ADMIN") {
    return { ok: false as const, status: 403 as const, error: "This account does not have admin access" };
  }
  if (!adminOnly && role === "ADMIN") {
    return { ok: false as const, status: 403 as const, error: "Administrator accounts must sign in at /admin/login" };
  }

  await createSession(user.id, role);
  return { ok: true as const };
}

export async function createSession(uid: string, role: string) {
  const token = await new SignJWT({ uid, role })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);
  cookies().set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession() {
  const token = cookies().get("session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return { uid: payload.uid as string, role: payload.role as string };
  } catch {
    return null;
  }
}

export async function getUser() {
  const s = await getSession();
  if (!s) return null;
  return prisma.user.findUnique({
    where: { id: s.uid },
    select: { id: true, name: true, email: true, phone: true, role: true },
  });
}

export function clearSession() {
  cookies().delete("session");
}
