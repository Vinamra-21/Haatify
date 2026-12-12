import { prisma } from "./db";
import type { Prisma } from "@prisma/client";

export const PAGE_SIZE = 12;

export type Filters = {
  city?: string;
  category?: string;
  sub?: string;
  q?: string;
  type?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
};

export async function searchListings(f: Filters) {
  const where: Prisma.ListingWhereInput = { status: "ACTIVE" };
  if (f.city) where.city = f.city;
  if (f.category) where.category = f.category;
  if (f.sub) where.subcategory = f.sub;
  if (f.type === "PRODUCT" || f.type === "SERVICE") where.type = f.type;
  if (f.q) {
    where.OR = [
      { name: { contains: f.q, mode: "insensitive" } },
      { detail: { contains: f.q, mode: "insensitive" } },
    ];
  }
  const min = parseInt(f.min || "");
  const max = parseInt(f.max || "");
  if (!isNaN(min) || !isNaN(max)) {
    where.price = { ...(isNaN(min) ? {} : { gte: min }), ...(isNaN(max) ? {} : { lte: max }) };
  }
  const orderBy: Prisma.ListingOrderByWithRelationInput =
    f.sort === "price_asc" ? { price: "asc" } : f.sort === "price_desc" ? { price: "desc" } : { createdAt: "desc" };
  const page = Math.max(1, parseInt(f.page || "1") || 1);
  const [items, total] = await Promise.all([
    prisma.listing.findMany({ where, orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.listing.count({ where }),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
