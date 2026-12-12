import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { catByName, COUNTRY } from "@/lib/data";
import { ImageStorageError, saveImage, MAX_IMAGES } from "@/lib/upload";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Log in to post a listing" }, { status: 401 });

  const f = await req.formData();
  const s = (k: string) => String(f.get(k) || "").trim();
  const type = s("type"), name = s("name"), detail = s("detail");
  const category = s("category"), subcategory = s("subcategory");
  const state = s("state"), city = s("city"), area = s("area");
  const price = parseInt(s("price"));
  const latitudeValue = s("latitude"), longitudeValue = s("longitude");

  if (type !== "PRODUCT" && type !== "SERVICE") return NextResponse.json({ error: "Choose product or service" }, { status: 400 });
  if (name.length < 3 || name.length > 100) return NextResponse.json({ error: "Name must be 3 to 100 characters" }, { status: 400 });
  if (detail.length < 10 || detail.length > 3000) return NextResponse.json({ error: "Details must be 10 to 3000 characters" }, { status: 400 });
  if (!catByName(category)?.subs.includes(subcategory)) return NextResponse.json({ error: "Choose a valid category and subcategory" }, { status: 400 });
  if (!state || !city || !area || state.length > 100 || city.length > 100 || area.length > 100)
    return NextResponse.json({ error: "Enter a valid state, city and area" }, { status: 400 });
  if (Boolean(latitudeValue) !== Boolean(longitudeValue))
    return NextResponse.json({ error: "Choose a valid map location" }, { status: 400 });
  const latitude = latitudeValue ? Number(latitudeValue) : null;
  const longitude = longitudeValue ? Number(longitudeValue) : null;
  if (
    (latitude !== null && (!Number.isFinite(latitude) || latitude < 6 || latitude > 38)) ||
    (longitude !== null && (!Number.isFinite(longitude) || longitude < 68 || longitude > 98))
  ) return NextResponse.json({ error: "Choose a map location in India" }, { status: 400 });
  if (isNaN(price) || price < 0 || price > 1_000_000_000) return NextResponse.json({ error: "Enter a valid price (0 or more)" }, { status: 400 });

  const files = f.getAll("images").filter((x): x is File => x instanceof File && x.size > 0);
  if (files.length > MAX_IMAGES) return NextResponse.json({ error: `Upload up to ${MAX_IMAGES} photos` }, { status: 400 });

  let images: string[] = [];
  try {
    images = await Promise.all(files.map(saveImage));
  } catch (e) {
    const status = e instanceof ImageStorageError ? 503 : 400;
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not save uploaded photos" }, { status });
  }

  const needsApproval = process.env.REQUIRE_APPROVAL === "true" && session.role !== "ADMIN";
  const listing = await prisma.listing.create({
    data: { type, name, detail, category, subcategory, country: COUNTRY, state, city, area, latitude, longitude, price, images, userId: session.uid, status: needsApproval ? "PENDING" : "ACTIVE" },
  });
  return NextResponse.json({ id: listing.id, status: listing.status });
}
