import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { formatPrice, timeAgo } from "@/lib/data";
import { deleteListing } from "../actions";
export const metadata = { title: "My ads" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await getUser();
  if (!user) redirect("/login?next=/my-listings");
  const items = await prisma.listing.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <div className="wrap" style={{ padding: "32px 0 56px" }}>
      <div className="sec-head"><h1 style={{ fontSize: 32 }}>My ads</h1><Link href="/post" className="btn">Post an ad</Link></div>
      <p className="meta" style={{ margin: "6px 0 18px" }}>Signed in as {user.name} ({user.email})</p>
      {items.length === 0 ? (
        <div className="empty"><h3>You have not posted anything yet</h3><p className="meta" style={{ marginBottom: 16 }}>Your first ad takes about two minutes.</p><Link href="/post" className="btn">Post an ad</Link></div>
      ) : (
        <div className="scroll-x">
          <table className="tbl">
            <thead><tr><th>Ad</th><th>Price</th><th>Location</th><th>Status</th><th>Posted</th><th></th></tr></thead>
            <tbody>
              {items.map((l) => (
                <tr key={l.id}>
                  <td><Link href={`/listing/${l.id}`} style={{ fontWeight: 700 }}>{l.name}</Link><div className="meta">{l.category}</div></td>
                  <td>{formatPrice(l.price)}</td>
                  <td>{l.area}, {l.city}</td>
                  <td><span className={`tag ${l.status}`}>{l.status === "PENDING" ? "Awaiting approval" : l.status === "ACTIVE" ? "Live" : "Hidden"}</span></td>
                  <td>{timeAgo(l.createdAt)}</td>
                  <td><div className="acts">
                    <Link href={`/my-listings/${l.id}/edit`} className="btn ghost sm">Edit</Link>
                    <form action={deleteListing.bind(null, l.id)}><button className="btn danger sm">Delete</button></form>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
