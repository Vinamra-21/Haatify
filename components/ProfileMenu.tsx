import Link from "next/link";
import LogoutButton from "./LogoutButton";

type ProfileUser = {
  name: string;
  email: string;
  role: string;
};

export default function ProfileMenu({ user }: { user: ProfileUser | null }) {
  return (
    <details className="profile-menu">
      <summary aria-label={user ? `Account menu for ${user.name}` : "Account menu"} title="Account">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" />
        </svg>
      </summary>
      <div className="profile-panel">
        {user ? (
          <>
            <div className="profile-info">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
              {user.role === "ADMIN" && <small>Administrator</small>}
            </div>
            <Link href="/my-listings">My ads</Link>
            {user.role === "ADMIN" && <Link href="/admin">Admin panel</Link>}
            <LogoutButton />
          </>
        ) : (
          <>
            <div className="profile-info"><strong>Welcome to Haatify</strong><span>Sign in to manage your account.</span></div>
            <Link href="/login">Log in</Link>
            <Link href="/register">Create an account</Link>
          </>
        )}
      </div>
    </details>
  );
}
