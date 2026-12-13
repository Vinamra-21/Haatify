import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession, isConfiguredAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || "").trim();
  const email = String(b.email || "").trim().toLowerCase();
  const phone = String(b.phone || "").replace(/\s|-/g, "");
  const password = String(b.password || "");
  if (name.length < 2) return NextResponse.json({ error: "Enter your full name" }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  if (!/^(\+91)?[6-9]\d{9}$/.test(phone)) return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number" }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  const isAdmin = isConfiguredAdmin(email);
  if (await prisma.user.findUnique({ where: { email } }))
    return NextResponse.json({
      error: isAdmin
        ? "This administrator account already exists. Sign in at /admin/login."
        : "An account with this email already exists. Log in instead.",
    }, { status: 409 });

  const user = await prisma.user.create({
    data: { name, email, phone: phone.slice(-10), passwordHash: await bcrypt.hash(password, 10), role: isAdmin ? "ADMIN" : "USER" },
  });
  if (!isAdmin) await createSession(user.id, user.role);
  return NextResponse.json({ ok: true, admin: isAdmin });
}
