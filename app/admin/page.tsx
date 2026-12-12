import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { formatPrice, timeAgo } from "@/lib/data";
import { deleteListing, setListingStatus } from "../actions";
export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: { status?: string } }) {
  const user = await getUser();
  if (!user) redirect("/admin/login?next=/admin");
  if (user.role !== "ADMIN") notFound();
  const status = ["PENDING", "ACTIVE", "HIDDEN"].includes(searchParams.status || "") ? (searchParams.status as "PENDING" | "ACTIVE" | "HIDDEN") : undefined;
  const [items, users, active, pending, hidden] = await Promise.all([
    prisma.listing.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 200, include: { user: { select: { name: true, phone: true } } } }),
    prisma.user.count(),
    prisma.listing.count({ where: { status: "ACTIVE" } }),
    prisma.listing.count({ where: { status: "PENDING" } }),
    prisma.listing.count({ where: { status: "HIDDEN" } }),
  ]);
  const tabs: [string, string | undefined][] = [["All", undefined], ["Pending", "PENDING"], ["Live", "ACTIVE"], ["Hidden", "HIDDEN"]];
  return (
    <div className="wrap" style={{ padding: "32px 0 56px" }}>
      <h1 style={{ fontSize: 32 }}>Admin panel</h1>
      <div className="stats">
        <div className="panel stat"><b>{users}</b><span className="meta">Users</span></div>
        <div className="panel stat"><b>{active}</b><span className="meta">Live ads</span></div>
        <div className="panel stat"><b>{pending}</b><span className="meta">Awaiting approval</span></div>
        <div className="panel stat"><b>{hidden}</b><span className="meta">Hidden</span></div>
      </div>
      <div className="chips" style={{ marginBottom: 16 }}>
        {tabs.map(([label, v]) => <Link key={label} className="chip" href={v ? `/admin?status=${v}` : "/admin"} style={status === v ? { borderColor: "var(--brand)", color: "var(--brand)" } : undefined}>{label}</Link>)}
      </div>
      <div className="scroll-x">
        <table className="tbl">
          <thead><tr><th>Ad</th><th>Seller</th><th>Price</th><th>Location</th><th>Status</th><th>Posted</th><th>Actions</th></tr></thead>
          <tbody>
            {items.length === 0 && <tr><td colSpan={7} className="meta">No ads in this view.</td></tr>}
            {items.map((l) => (
              <tr key={l.id}>
                <td><Link href={`/listing/${l.id}`} style={{ fontWeight: 700 }}>{l.name}</Link><div className="meta">{l.category} / {l.subcategory}</div></td>
                <td>{l.user.name}<div className="meta">{l.user.phone}</div></td>
                <td>{formatPrice(l.price)}</td>
                <td>{l.area}, {l.city}</td>
                <td><span className={`tag ${l.status}`}>{l.status}</span></td>
                <td>{timeAgo(l.createdAt)}</td>
                <td>
                  <div className="acts">
                    {l.status !== "ACTIVE" && <form action={setListingStatus.bind(null, l.id, "ACTIVE")}><button className="btn sm">Approve</button></form>}
                    {l.status !== "HIDDEN" && <form action={setListingStatus.bind(null, l.id, "HIDDEN")}><button className="btn ghost sm">Hide</button></form>}
                    <form action={deleteListing.bind(null, l.id)}><button className="btn danger sm">Delete</button></form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
