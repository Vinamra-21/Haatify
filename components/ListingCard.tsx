import Link from "next/link";
import type { Listing } from "@prisma/client";
import { catByName, formatPrice, timeAgo } from "@/lib/data";
import { listingImageSrc } from "@/lib/images";

export default function ListingCard({ l }: { l: Listing }) {
  const icon = catByName(l.category)?.icon ?? "🛍️";
  return (
    <Link href={`/listing/${l.id}`} className="card">
      <div className="ph">
        {l.images[0] ? <img src={listingImageSrc(l.id, 0, l.images[0])} alt={l.name} loading="lazy" /> : <span aria-hidden>{icon}</span>}
        <span className="badge">{l.type === "SERVICE" ? "Service" : "Product"}</span>
      </div>
      <div className="body">
        <div className="price">{formatPrice(l.price)}</div>
        <h3>{l.name}</h3>
        <div className="meta">{l.area}, {l.city}</div>
        <div className="meta">{timeAgo(l.createdAt)}</div>
      </div>
    </Link>
  );
}
