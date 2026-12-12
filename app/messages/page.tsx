import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
export const metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/messages");

  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ buyerId: user.id }, { listing: { userId: user.id } }] },
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      buyer: { select: { id: true, name: true } },
      listing: { select: { id: true, name: true, city: true, user: { select: { name: true } } } },
      messages: { orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1 },
    },
  });
  const unread = conversations.length
    ? await prisma.message.groupBy({
        by: ["conversationId"],
        where: {
          conversationId: { in: conversations.map((conversation) => conversation.id) },
          senderId: { not: user.id },
          readAt: null,
        },
        _count: { _all: true },
      })
    : [];
  const unreadByConversation = new Map(unread.map((entry) => [entry.conversationId, entry._count._all]));

  return (
    <div className="wrap messages-page">
      <div className="sec-head"><h1>Messages</h1><Link href="/listings">Browse listings</Link></div>
      {conversations.length === 0 ? (
        <div className="empty"><h3>No conversations yet</h3><p className="meta">Start a chat from any listing to contact its seller.</p></div>
      ) : (
        <div className="conversation-list">
          {conversations.map((conversation) => {
            const isBuyer = conversation.buyerId === user.id;
            const otherName = isBuyer ? conversation.listing.user.name : conversation.buyer.name;
            const latestMessage = conversation.messages[0];
            const unreadCount = unreadByConversation.get(conversation.id) ?? 0;
            return (
              <Link key={conversation.id} className="conversation-item panel" href={`/messages/${conversation.id}`}>
                <div className="conversation-top">
                  <strong>{otherName}</strong>
                  {latestMessage && <time className="meta">{new Date(latestMessage.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</time>}
                </div>
                <div className="meta">Re: {conversation.listing.name} · {conversation.listing.city}</div>
                <div className="conversation-preview">
                  <span>{latestMessage ? `${latestMessage.senderId === user.id ? "You: " : ""}${latestMessage.body}` : "No messages yet"}</span>
                  {unreadCount > 0 && <span className="unread-count" aria-label={`${unreadCount} unread messages`}>{unreadCount}</span>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
