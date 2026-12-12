"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ChatStartButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function startChat() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${encodeURIComponent(listingId)}/conversations`, { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/listing/${listingId}`)}`);
        return;
      }
      if (!response.ok) {
        setError(data.error || "Could not open this chat.");
        return;
      }
      router.push(`/messages/${data.conversationId}`);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chat-start">
      <button className="btn wide" type="button" onClick={startChat} disabled={busy}>
        {busy ? "Opening chat..." : "Message seller"}
      </button>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}
