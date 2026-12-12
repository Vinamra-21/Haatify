import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession, isConfiguredAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(String(b.password || ""), user.passwordHash)))
    return NextResponse.json({ error: "Email or password is incorrect" }, { status: 401 });
  const role = isConfiguredAdmin(email) && user.role !== "ADMIN"
    ? (await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } })).role
    : user.role;
  await createSession(user.id, role);
  return NextResponse.json({ ok: true });
}
