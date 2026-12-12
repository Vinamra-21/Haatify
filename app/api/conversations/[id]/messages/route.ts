import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Log in to view messages" }, { status: 401 });

  const conversation = await prisma.conversation.findUnique({
    where: { id: params.id },
    select: { buyerId: true, listing: { select: { userId: true } } },
  });
  if (!conversation || (conversation.buyerId !== session.uid && conversation.listing.userId !== session.uid)) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  await prisma.message.updateMany({
    where: { conversationId: params.id, senderId: { not: session.uid }, readAt: null },
    data: { readAt: new Date() },
  });
  const messages = await prisma.message.findMany({
    where: { conversationId: params.id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 200,
    include: { sender: { select: { id: true, name: true } } },
  });

  return NextResponse.json(
    { messages: messages.reverse().map((message) => ({
      id: message.id,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
      senderId: message.senderId,
      senderName: message.sender.name,
    })) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Log in to send messages" }, { status: 401 });

  const conversation = await prisma.conversation.findUnique({
    where: { id: params.id },
    select: { buyerId: true, listing: { select: { userId: true } } },
  });
  if (!conversation || (conversation.buyerId !== session.uid && conversation.listing.userId !== session.uid)) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const text = String(body.text || "").trim();
  if (!text || text.length > 2000) {
    return NextResponse.json({ error: "Message must be between 1 and 2000 characters" }, { status: 400 });
  }

  const message = await prisma.$transaction(async (tx) => {
    const created = await tx.message.create({
      data: { conversationId: params.id, senderId: session.uid, body: text },
      include: { sender: { select: { id: true, name: true } } },
    });
    await tx.conversation.update({ where: { id: params.id }, data: { updatedAt: new Date() } });
    return created;
  });
  return NextResponse.json({
    id: message.id,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
    senderId: message.senderId,
    senderName: message.sender.name,
  }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
