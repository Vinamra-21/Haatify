import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { catByName, COUNTRY, LOCATIONS } from "@/lib/data";
import { saveImage, MAX_IMAGES } from "@/lib/upload";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Log in to post a listing" }, { status: 401 });

  const f = await req.formData();
  const s = (k: string) => String(f.get(k) || "").trim();
  const type = s("type"), name = s("name"), detail = s("detail");
  const category = s("category"), subcategory = s("subcategory");
  const state = s("state"), city = s("city"), area = s("area");
  const price = parseInt(s("price"));

  if (type !== "PRODUCT" && type !== "SERVICE") return NextResponse.json({ error: "Choose product or service" }, { status: 400 });
  if (name.length < 3 || name.length > 100) return NextResponse.json({ error: "Name must be 3 to 100 characters" }, { status: 400 });
  if (detail.length < 10 || detail.length > 3000) return NextResponse.json({ error: "Details must be 10 to 3000 characters" }, { status: 400 });
  if (!catByName(category)?.subs.includes(subcategory)) return NextResponse.json({ error: "Choose a valid category and subcategory" }, { status: 400 });
  if (!LOCATIONS[state]?.[city]?.includes(area)) return NextResponse.json({ error: "Choose a valid state, city and area" }, { status: 400 });
  if (isNaN(price) || price < 0 || price > 1_000_000_000) return NextResponse.json({ error: "Enter a valid price (0 or more)" }, { status: 400 });

  const files = f.getAll("images").filter((x): x is File => x instanceof File && x.size > 0);
  if (files.length > MAX_IMAGES) return NextResponse.json({ error: `Upload up to ${MAX_IMAGES} photos` }, { status: 400 });

  let images: string[] = [];
  try {
    images = await Promise.all(files.map(saveImage));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }

  const needsApproval = process.env.REQUIRE_APPROVAL === "true" && session.role !== "ADMIN";
  const listing = await prisma.listing.create({
    data: { type, name, detail, category, subcategory, country: COUNTRY, state, city, area, price, images, userId: session.uid, status: needsApproval ? "PENDING" : "ACTIVE" },
  });
  return NextResponse.json({ id: listing.id, status: listing.status });
}
