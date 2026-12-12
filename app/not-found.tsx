import Link from "next/link";

export default function NotFound() {
  return (
    <div className="auth" style={{ textAlign: "center" }}>
      <h1>Page not found</h1>
      <p className="meta" style={{ margin: "8px 0 20px" }}>This ad may have been removed, or the link is wrong.</p>
      <Link href="/" className="btn">Back to home</Link>
    </div>
  );
}
