"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AccountNameForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      const response = await fetch("/api/account/name", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 401) {
          router.push("/login?next=/account");
          return;
        }
        setError(data.error || "Could not update your name.");
        return;
      }
      setName(data.name);
      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="account-name">Display name</label>
        <input id="account-name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required />
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      {saved && <p className="success-message" role="status">Name updated.</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? "Saving..." : "Save name"}</button>
    </form>
  );
}
