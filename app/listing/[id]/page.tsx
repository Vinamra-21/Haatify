import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { catByName, formatPrice, slugify, timeAgo } from "@/lib/data";
import Gallery from "@/components/Gallery";
import ListingCard from "@/components/ListingCard";
import ChatStartButton from "@/components/ChatStartButton";
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const l = await prisma.listing.findUnique({ where: { id: params.id }, select: { name: true, city: true } });
  return { title: l ? `${l.name} in ${l.city}` : "Listing" };
}

export default async function ListingPage({ params }: { params: { id: string } }) {
  const l = await prisma.listing.findUnique({ where: { id: params.id }, include: { user: { select: { name: true, phone: true, createdAt: true } } } });
  if (!l) notFound();
  const session = await getSession();
  const canSee = l.status === "ACTIVE" || session?.role === "ADMIN" || session?.uid === l.userId;
  if (!canSee) notFound();

  const similar = await prisma.listing.findMany({
    where: { status: "ACTIVE", category: l.category, id: { not: l.id } },
    orderBy: { createdAt: "desc" },
    take: 4,
  });
  const cat = catByName(l.category);
  const citySlug = slugify(l.city), catSlug = slugify(l.category);
  const msg = encodeURIComponent(`Hi, I saw your ad "${l.name}" on Haatify. Is it still available?`);

  return (
    <div className="wrap">
      <div className="page-head">
        <div className="crumbs">
          <Link href="/">Home</Link> / <Link href={`/category/${catSlug}`}>{l.category}</Link> / <Link href={`/city/${citySlug}/${catSlug}`}>{l.city}</Link>
        </div>
      </div>
      {l.status !== "ACTIVE" && (
        <div className="note">This ad is {l.status === "PENDING" ? "waiting for admin approval" : "hidden"} and is only visible to you.</div>
      )}
      <div className="detail">
        <div>
          <Gallery listingId={l.id} images={l.images} name={l.name} icon={cat?.icon ?? "🛍️"} />
          <div className="panel" style={{ marginTop: 20 }}>
            <h2 style={{ fontSize: 20, marginBottom: 6 }}>Details</h2>
            <p className="desc">{l.detail}</p>
          </div>
        </div>
        <aside style={{ display: "grid", gap: 16 }}>
          <div className="panel">
            <div className="price" style={{ fontSize: 32 }}>{formatPrice(l.price)}</div>
            <h1 style={{ fontSize: 24, margin: "6px 0 4px" }}>{l.name}</h1>
            <p className="meta">Posted {timeAgo(l.createdAt)}</p>
            <dl className="facts">
              <dt>Type</dt><dd>{l.type === "SERVICE" ? "Service" : "Product"}</dd>
              <dt>Category</dt><dd>{l.category}</dd>
              <dt>Subcategory</dt><dd>{l.subcategory}</dd>
              <dt>Location</dt><dd>{l.area}, {l.city}, {l.state}, {l.country}</dd>
            </dl>
          </div>
          {l.latitude !== null && l.longitude !== null && (
            <div className="panel map-panel">
              <h2>Approximate map location</h2>
              <iframe
                title={`Approximate location in ${l.city}`}
                loading="lazy"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${l.longitude - 0.01}%2C${l.latitude - 0.01}%2C${l.longitude + 0.01}%2C${l.latitude + 0.01}&layer=mapnik&marker=${l.latitude}%2C${l.longitude}`}
              />
              <a href={`https://www.openstreetmap.org/?mlat=${l.latitude}&mlon=${l.longitude}#map=15/${l.latitude}/${l.longitude}`} target="_blank" rel="noopener noreferrer">
                Open larger map
              </a>
            </div>
          )}
          <div className="panel seller">
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div className="avatar" aria-hidden>{l.user.name[0]?.toUpperCase()}</div>
              <div><b>{l.user.name}</b><div className="meta">On Haatify since {new Date(l.user.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</div></div>
            </div>
            {l.status === "ACTIVE" && session?.uid !== l.userId && <ChatStartButton listingId={l.id} />}
            {session?.uid !== l.userId && (
              <>
                <a className="btn wide" href={`tel:+91${l.user.phone}`}>Call +91 {l.user.phone}</a>
                <a className="btn wide wa" href={`https://wa.me/91${l.user.phone}?text=${msg}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
                <a className="btn wide ghost" href={`sms:+91${l.user.phone}?body=${msg}`}>Send SMS</a>
              </>
            )}
          </div>
        </aside>
      </div>
      {similar.length > 0 && (
        <section style={{ paddingBottom: 56 }}>
          <h2 style={{ fontSize: 24, marginBottom: 16 }}>More in {l.category}</h2>
          <div className="grid">{similar.map((s) => <ListingCard key={s.id} l={s} />)}</div>
        </section>
      )}
    </div>
  );
}
