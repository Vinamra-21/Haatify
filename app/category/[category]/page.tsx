import { notFound } from "next/navigation";
import ListingsView from "@/components/ListingsView";
import { ALL_CITIES, catBySlug } from "@/lib/data";
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { category: string } }) {
  return { title: catBySlug(params.category)?.name ?? "Category" };
}

export default function Page({ params, searchParams }: { params: { category: string }; searchParams: Record<string, string | undefined> }) {
  const cat = catBySlug(params.category);
  if (!cat) notFound();
  return (
    <ListingsView
      title={cat.name}
      crumbs={[{ label: "Home", href: "/" }, { label: cat.name }]}
      basePath={`/category/${params.category}`}
      fixed={{ category: cat.name }}
      searchParams={searchParams}
      chips={ALL_CITIES.map((c) => ({ label: c.city, href: `/city/${c.slug}/${params.category}` }))}
    />
  );
}
