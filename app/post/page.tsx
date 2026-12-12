import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import PostForm from "@/components/PostForm";
export const metadata = { title: "Post an ad" };
export const dynamic = "force-dynamic";

export default async function Page() {
  if (!(await getUser())) redirect("/login?next=/post");
  return (
    <div className="postwrap">
      <h1 style={{ fontSize: 34 }}>Post an ad</h1>
      <p className="meta">Free to post. Your registered mobile number is shown to buyers so they can contact you.</p>
      <div style={{ marginTop: 20 }}><PostForm /></div>
    </div>
  );
}
