import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ImageStorageError, saveImage, MAX_IMAGES } from "@/lib/upload";
import { parseListingInput } from "@/lib/listing-input";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Log in to post a listing" }, { status: 401 });

  const f = await req.formData();
  const parsed = parseListingInput(f);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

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
    data: { ...parsed.value, images, userId: session.uid, status: needsApproval ? "PENDING" : "ACTIVE" },
  });
  return NextResponse.json({ id: listing.id, status: listing.status });
}
