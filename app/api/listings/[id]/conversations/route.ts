import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Log in to chat with the seller" }, { status: 401 });

  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    select: { id: true, userId: true, status: true },
  });
  if (!listing || listing.status !== "ACTIVE") {
    return NextResponse.json({ error: "This listing is not available for chat" }, { status: 404 });
  }
  if (listing.userId === session.uid) {
    return NextResponse.json({ error: "You cannot start a chat with yourself" }, { status: 400 });
  }

  const conversation = await prisma.conversation.upsert({
    where: { listingId_buyerId: { listingId: listing.id, buyerId: session.uid } },
    update: {},
    create: { listingId: listing.id, buyerId: session.uid },
    select: { id: true },
  });
  return NextResponse.json({ conversationId: conversation.id });
}
