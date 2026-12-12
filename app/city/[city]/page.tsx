import { notFound } from "next/navigation";
import ListingsView from "@/components/ListingsView";
import { CATEGORIES, cityBySlug, slugify } from "@/lib/data";
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { city: string } }) {
  const c = cityBySlug(params.city);
  return { title: c ? `Ads in ${c.city}` : "City" };
}

export default function Page({ params, searchParams }: { params: { city: string }; searchParams: Record<string, string | undefined> }) {
  const c = cityBySlug(params.city);
  if (!c) notFound();
  return (
    <ListingsView
      title={`Ads in ${c.city}`}
      crumbs={[{ label: "Home", href: "/" }, { label: c.state }, { label: c.city }]}
      basePath={`/city/${params.city}`}
      fixed={{ city: c.city }}
      searchParams={{ ...searchParams, category: searchParams.category }}
      chips={CATEGORIES.map((cat) => ({ label: cat.name, href: `/city/${params.city}/${slugify(cat.name)}` }))}
    />
  );
}
