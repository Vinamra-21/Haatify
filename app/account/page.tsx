import { redirect } from "next/navigation";
import AccountNameForm from "@/components/AccountNameForm";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/login?next=/account");

  return (
    <div className="postwrap">
      <section className="panel">
        <h1 style={{ fontSize: 30 }}>Your account</h1>
        <p className="meta" style={{ marginTop: 8 }}>Email: {user.email}</p>
        <AccountNameForm initialName={user.name} />
      </section>
    </div>
  );
}
