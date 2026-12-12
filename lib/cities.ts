import { prisma } from "@/lib/db";
import { cityBySlug, slugify } from "@/lib/data";

export async function resolveCityBySlug(slug: string) {
  const knownCity = cityBySlug(slug);
  if (knownCity) return knownCity;

  const cities = await prisma.listing.findMany({
    where: { status: "ACTIVE" },
    select: { city: true, state: true },
    distinct: ["city", "state"],
  });
  return cities.find((entry) => slugify(entry.city) === slug) ?? null;
}
