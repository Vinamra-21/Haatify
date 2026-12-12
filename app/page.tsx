import Link from "next/link";
import { prisma } from "@/lib/db";
import { ALL_CITIES, CATEGORIES, slugify } from "@/lib/data";
import ListingCard from "@/components/ListingCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const latest = await prisma.listing.findMany({ where: { status: "ACTIVE" }, orderBy: { createdAt: "desc" }, take: 8 });
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>Buy, sell and hire in your own city.</h1>
          <p>Post a free ad in minutes. Find phones, flats, cars and local services from people nearby.</p>
          <form className="search" action="/listings" role="search">
            <input name="q" placeholder="Search for anything" aria-label="Search" />
            <select name="city" aria-label="City" defaultValue="">
              <option value="">All India</option>
              {ALL_CITIES.map((c) => <option key={c.slug} value={c.city}>{c.city}</option>)}
            </select>
            <button className="btn">Search</button>
          </form>
        </div>
      </section>

      <div className="wrap">
        <section className="section">
          <h2>Browse by category</h2>
          <div className="cats">
            {CATEGORIES.map((c) => (
              <Link key={c.name} href={`/category/${slugify(c.name)}`} className="cat"><span aria-hidden>{c.icon}</span>{c.name}</Link>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>Popular cities</h2>
          <div className="chips">
            {ALL_CITIES.map((c) => <Link key={c.slug} href={`/city/${c.slug}`} className="chip">{c.city}</Link>)}
          </div>
        </section>

        <section className="section" style={{ paddingBottom: 56 }}>
          <div className="sec-head"><h2>Fresh listings</h2><Link href="/listings">See all</Link></div>
          {latest.length === 0 ? (
            <div className="empty"><h3>No ads yet</h3><p className="meta" style={{ marginBottom: 16 }}>Post the first one and it will show up here.</p><Link href="/post" className="btn">Post an ad</Link></div>
          ) : (
            <div className="grid">{latest.map((l) => <ListingCard key={l.id} l={l} />)}</div>
          )}
        </section>
      </div>
    </>
  );
}
