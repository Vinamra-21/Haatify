import { notFound } from "next/navigation";
import ListingsView from "@/components/ListingsView";
import { catBySlug, cityBySlug } from "@/lib/data";
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { city: string; category: string } }) {
  const c = cityBySlug(params.city), cat = catBySlug(params.category);
  return { title: c && cat ? `${cat.name} in ${c.city}` : "Listings" };
}

export default function Page({ params, searchParams }: { params: { city: string; category: string }; searchParams: Record<string, string | undefined> }) {
  const c = cityBySlug(params.city), cat = catBySlug(params.category);
  if (!c || !cat) notFound();
  return (
    <ListingsView
      title={`${cat.name} in ${c.city}`}
      crumbs={[{ label: "Home", href: "/" }, { label: c.city, href: `/city/${params.city}` }, { label: cat.name }]}
      basePath={`/city/${params.city}/${params.category}`}
      fixed={{ city: c.city, category: cat.name }}
      searchParams={searchParams}
    />
  );
}
