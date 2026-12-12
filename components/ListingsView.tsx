import Link from "next/link";
import { ALL_CITIES, CATEGORIES, catByName } from "@/lib/data";
import { searchListings, type Filters } from "@/lib/listings";
import ListingCard from "./ListingCard";

type Props = {
  title: string;
  crumbs: { label: string; href?: string }[];
  basePath: string;
  fixed: { city?: string; category?: string };
  searchParams: Record<string, string | undefined>;
  chips?: { label: string; href: string }[];
};

export default async function ListingsView({ title, crumbs, basePath, fixed, searchParams: sp, chips }: Props) {
  const city = fixed.city ?? sp.city;
  const category = fixed.category ?? sp.category;
  const f: Filters = { city, category, sub: sp.sub, q: sp.q, type: sp.type, min: sp.min, max: sp.max, sort: sp.sort, page: sp.page };
  const { items, total, page, pages } = await searchListings(f);
  const subs = category ? catByName(category)?.subs ?? [] : [];

  const qs = (p: number) => {
    const u = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => v && k !== "page" && u.set(k, v));
    u.set("page", String(p));
    return `${basePath}?${u.toString()}`;
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <div className="crumbs">
          {crumbs.map((c, i) => (
            <span key={i}>{c.href ? <Link href={c.href}>{c.label}</Link> : c.label}{i < crumbs.length - 1 && " / "}</span>
          ))}
        </div>
        <h1>{title}</h1>
        {chips && chips.length > 0 && (
          <div className="chips" style={{ marginTop: 14 }}>
            {chips.map((c) => <Link key={c.href} href={c.href} className="chip">{c.label}</Link>)}
          </div>
        )}
      </div>

      <div className="layout">
        <form className="panel filters" action={basePath} method="get">
          <div className="field"><label htmlFor="q">Search</label><input id="q" name="q" defaultValue={sp.q} placeholder="What are you looking for?" /></div>
          {!fixed.city && (
            <div className="field"><label htmlFor="city">City</label>
              <select id="city" name="city" defaultValue={city || ""}>
                <option value="">All India</option>
                {ALL_CITIES.map((c) => <option key={c.slug} value={c.city}>{c.city}</option>)}
              </select></div>
          )}
          {!fixed.category && (
            <div className="field"><label htmlFor="category">Category</label>
              <select id="category" name="category" defaultValue={category || ""}>
                <option value="">All categories</option>
                {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
              </select></div>
          )}
          {subs.length > 0 && (
            <div className="field"><label htmlFor="sub">Subcategory</label>
              <select id="sub" name="sub" defaultValue={sp.sub || ""}>
                <option value="">All</option>
                {subs.map((s) => <option key={s}>{s}</option>)}
              </select></div>
          )}
          <div className="field"><label htmlFor="type">Listing type</label>
            <select id="type" name="type" defaultValue={sp.type || ""}>
              <option value="">Products and services</option>
              <option value="PRODUCT">Products only</option>
              <option value="SERVICE">Services only</option>
            </select></div>
          <div className="field"><label>Price (₹)</label>
            <div className="row2">
              <input name="min" type="number" min={0} placeholder="Min" defaultValue={sp.min} aria-label="Minimum price" />
              <input name="max" type="number" min={0} placeholder="Max" defaultValue={sp.max} aria-label="Maximum price" />
            </div></div>
          <div className="field"><label htmlFor="sort">Sort by</label>
            <select id="sort" name="sort" defaultValue={sp.sort || ""}>
              <option value="">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select></div>
          <button className="btn">Apply filters</button>
          <Link href={basePath} className="meta" style={{ textAlign: "center" }}>Clear all</Link>
        </form>

        <section>
          <p className="count">{total} {total === 1 ? "ad" : "ads"} found</p>
          {items.length === 0 ? (
            <div className="empty">
              <h3>No ads match yet</h3>
              <p className="meta" style={{ marginBottom: 16 }}>Try fewer filters, or be the first to post here.</p>
              <Link href="/post" className="btn">Post an ad</Link>
            </div>
          ) : (
            <div className="grid">{items.map((l) => <ListingCard key={l.id} l={l} />)}</div>
          )}
          {pages > 1 && (
            <div className="pager">
              {page > 1 && <Link className="btn ghost sm" href={qs(page - 1)}>Previous</Link>}
              <span>Page {page} of {pages}</span>
              {page < pages && <Link className="btn ghost sm" href={qs(page + 1)}>Next</Link>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
