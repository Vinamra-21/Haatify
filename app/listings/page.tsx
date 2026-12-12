import ListingsView from "@/components/ListingsView";
export const dynamic = "force-dynamic";
export const metadata = { title: "All listings" };

export default function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  return <ListingsView title="All listings" crumbs={[{ label: "Home", href: "/" }, { label: "Listings" }]} basePath="/listings" fixed={{}} searchParams={searchParams} />;
}
