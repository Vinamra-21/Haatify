import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Log in to update your account" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Name must be between 2 and 80 characters" }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: session.uid },
    data: { name },
    select: { name: true },
  });
  return NextResponse.json({ name: user.name });
}
