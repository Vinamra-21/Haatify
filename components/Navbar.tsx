import Link from "next/link";
import { getUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";
import ThemeToggle from "./ThemeToggle";

export default async function Navbar() {
  const user = await getUser();
  return (
    <header className="nav">
      <div className="wrap">
        <Link href="/" className="logo">Haatify<b>.</b></Link>
        <div className="grow" />
        <nav className="nav-links" aria-label="Main">
          <Link href="/listings" className="hide-sm">Browse</Link>
          <ThemeToggle />
          {user ? (
            <>
              {user.role === "ADMIN" && <Link href="/admin">Admin</Link>}
              <Link href="/my-listings" className="hide-sm">My ads</Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/register" className="hide-sm">Register</Link>
            </>
          )}
          <Link href="/post" className="btn mark" style={{ color: "#2b1d00", marginLeft: 6 }}>Post an ad</Link>
        </nav>
      </div>
    </header>
  );
}
