import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(String(b.password || ""), user.passwordHash)))
    return NextResponse.json({ error: "Email or password is incorrect" }, { status: 401 });
  await createSession(user.id, user.role);
  return NextResponse.json({ ok: true });
}
