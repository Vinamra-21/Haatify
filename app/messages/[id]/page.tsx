import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ConversationChat from "@/components/ConversationChat";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
export const metadata = { title: "Conversation" };
export const dynamic = "force-dynamic";

export default async function ConversationPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(`/messages/${params.id}`)}`);

  const conversation = await prisma.conversation.findUnique({
    where: { id: params.id },
    include: {
      buyer: { select: { id: true, name: true } },
      listing: { select: { id: true, name: true, city: true, userId: true, user: { select: { name: true } } } },
      messages: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 200,
        include: { sender: { select: { id: true, name: true } } },
      },
    },
  });
  if (!conversation || (conversation.buyerId !== session.uid && conversation.listing.userId !== session.uid)) notFound();

  const otherName = conversation.buyerId === session.uid ? conversation.listing.user.name : conversation.buyer.name;
  const initialMessages = conversation.messages.reverse().map((message) => ({
    id: message.id,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
    senderId: message.senderId,
    senderName: message.sender.name,
  }));

  return (
    <div className="chat-page">
      <div className="chat-heading">
        <Link href="/messages" className="chat-back">← Messages</Link>
        <h1>{otherName}</h1>
        <Link href={`/listing/${conversation.listing.id}`} className="meta">Re: {conversation.listing.name} in {conversation.listing.city}</Link>
      </div>
      <ConversationChat conversationId={conversation.id} currentUserId={session.uid} initialMessages={initialMessages} />
    </div>
  );
}
