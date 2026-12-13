"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthForm({ mode, next, adminOnly = false }: { mode: "login" | "register"; next?: string; adminOnly?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isReg = mode === "register";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const endpoint = adminOnly ? "/api/admin/login" : `/api/auth/${mode}`;
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({})) as { error?: string; admin?: boolean };
    setBusy(false);
    if (!res.ok) return setError(data.error || "Something went wrong. Try again.");
    if (isReg && data.admin) {
      router.push("/admin/login");
      return;
    }
    const destination = adminOnly
      ? next?.startsWith("/admin") ? next : "/admin"
      : next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
    router.push(destination);
    router.refresh();
  }

  return (
    <div className="auth">
      <h1>{isReg ? "Create your account" : adminOnly ? "Admin sign in" : "Welcome back"}</h1>
      <p className="meta">{isReg ? "Register to post ads and be contacted by buyers." : adminOnly ? "Sign in with an administrator account to manage Haatify." : "Log in to manage your ads."}</p>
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
        <button className="btn wide" disabled={busy}>{busy ? "Please wait" : isReg ? "Create account" : adminOnly ? "Admin sign in" : "Log in"}</button>
      </form>
      <p className="meta" style={{ marginTop: 16, textAlign: "center" }}>
        {isReg ? <>Already registered? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} style={{ color: "var(--brand)", fontWeight: 700 }}>Log in</Link></>
          : adminOnly ? <>Regular user? <Link href="/login" style={{ color: "var(--brand)", fontWeight: 700 }}>Use regular sign in</Link></>
            : <>New here? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} style={{ color: "var(--brand)", fontWeight: 700 }}>Create an account</Link><br />Administrator? <Link href="/admin/login" style={{ color: "var(--brand)", fontWeight: 700 }}>Admin sign in</Link></>}
      </p>
    </div>
  );
}
