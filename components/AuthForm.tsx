"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isReg = mode === "register";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Something went wrong. Try again.");
    router.push(next && next.startsWith("/") ? next : "/");
    router.refresh();
  }

  return (
    <div className="auth">
      <h1>{isReg ? "Create your account" : "Welcome back"}</h1>
      <p className="meta">{isReg ? "Register to post ads and be contacted by buyers." : "Log in to manage your ads."}</p>
      <form className="form panel" onSubmit={submit}>
        {error && <div className="err" role="alert">{error}</div>}
        {isReg && (
          <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" autoComplete="name" required /></div>
        )}
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
        {isReg && (
          <div className="field"><label htmlFor="phone">Mobile number</label><input id="phone" name="phone" type="tel" inputMode="numeric" placeholder="10-digit number" autoComplete="tel" required /></div>
        )}
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" minLength={isReg ? 8 : undefined} autoComplete={isReg ? "new-password" : "current-password"} required />
        </div>
        <button className="btn wide" disabled={busy}>{busy ? "Please wait" : isReg ? "Create account" : "Log in"}</button>
      </form>
      <p className="meta" style={{ marginTop: 16, textAlign: "center" }}>
        {isReg ? <>Already registered? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} style={{ color: "var(--brand)", fontWeight: 700 }}>Log in</Link></>
          : <>New here? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} style={{ color: "var(--brand)", fontWeight: 700 }}>Create an account</Link></>}
      </p>
    </div>
  );
}
