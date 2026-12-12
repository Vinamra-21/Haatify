"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type ChatMessage = {
  id: string;
  body: string;
  createdAt: string;
  senderId: string;
  senderName: string;
};

export default function ConversationChat({
  conversationId,
  currentUserId,
  initialMessages,
}: {
  conversationId: string;
  currentUserId: string;
  initialMessages: ChatMessage[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const refreshMessages = useCallback(async () => {
    const response = await fetch(`/api/conversations/${encodeURIComponent(conversationId)}/messages`, { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      router.push(`/login?next=${encodeURIComponent(`/messages/${conversationId}`)}`);
      return;
    }
    if (!response.ok) throw new Error(data.error || "Could not refresh messages.");
    setMessages(data.messages);
  }, [conversationId, router]);

  useEffect(() => {
    let active = true;
    let requestRunning = false;
    const poll = async () => {
      if (!active || requestRunning || document.visibilityState !== "visible") return;
      requestRunning = true;
      try {
        await refreshMessages();
        if (active) setError("");
      } catch {
        if (active) setError("Messages could not be refreshed. Retrying shortly.");
      } finally {
        requestRunning = false;
      }
    };

    void poll();
    const timer = window.setInterval(() => void poll(), 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [refreshMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch(`/api/conversations/${encodeURIComponent(conversationId)}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: body }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/messages/${conversationId}`)}`);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not send this message.");
      setText("");
      await refreshMessages();
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Could not send this message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="chat-panel panel">
      <div className="chat-messages" role="log" aria-live="polite" aria-label="Conversation messages">
        {messages.length === 0 && <p className="chat-empty">Start the conversation with a message.</p>}
        {messages.map((message) => (
          <article key={message.id} className={`chat-message${message.senderId === currentUserId ? " mine" : ""}`}>
            <div className="chat-message-meta">
              <strong>{message.senderId === currentUserId ? "You" : message.senderName}</strong>
              <time dateTime={message.createdAt}>
                {new Date(message.createdAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
              </time>
            </div>
            <p>{message.body}</p>
          </article>
        ))}
        <div ref={endRef} />
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <form className="chat-composer" onSubmit={sendMessage}>
        <label className="sr-only" htmlFor="chat-message">Message</label>
        <textarea
          id="chat-message"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a message..."
          maxLength={2000}
          rows={2}
          required
        />
        <button className="btn" type="submit" disabled={sending || !text.trim()}>{sending ? "Sending..." : "Send"}</button>
      </form>
      <p className="meta chat-poll-note">New messages refresh automatically every few seconds.</p>
    </section>
  );
}
