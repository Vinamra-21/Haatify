import { notFound } from "next/navigation";
import ListingsView from "@/components/ListingsView";
import { CATEGORIES, slugify } from "@/lib/data";
import { resolveCityBySlug } from "@/lib/cities";
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { city: string } }) {
  const c = await resolveCityBySlug(params.city);
  return { title: c ? `Ads in ${c.city}` : "City" };
}

export default async function Page({ params, searchParams }: { params: { city: string }; searchParams: Record<string, string | undefined> }) {
  const c = await resolveCityBySlug(params.city);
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
