import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseListingInput } from "@/lib/listing-input";
import { ImageStorageError, MAX_IMAGES, saveImage } from "@/lib/upload";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Log in to edit your ad" }, { status: 401 });

  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    select: { userId: true, images: true },
  });
  if (!listing || listing.userId !== session.uid) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const form = await req.formData();
  const parsed = parseListingInput(form);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const requestedImages = form.getAll("existingImages");
  const existingImages = requestedImages.filter((image): image is string => typeof image === "string");
  if (
    existingImages.length !== requestedImages.length ||
    new Set(existingImages).size !== existingImages.length ||
    existingImages.some((image) => !listing.images.includes(image))
  ) {
    return NextResponse.json({ error: "One or more selected photos are invalid. Reload the page and try again." }, { status: 400 });
  }

  const files = form.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
  if (existingImages.length + files.length > MAX_IMAGES) {
    return NextResponse.json({ error: `Keep or upload up to ${MAX_IMAGES} photos` }, { status: 400 });
  }

  let uploadedImages: string[];
  try {
    uploadedImages = await Promise.all(files.map(saveImage));
  } catch (error) {
    const status = error instanceof ImageStorageError ? 503 : 400;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not save uploaded photos" },
      { status },
    );
  }

  const updated = await prisma.listing.update({
    where: { id: params.id },
    data: { ...parsed.value, images: [...existingImages, ...uploadedImages] },
    select: { id: true, status: true },
  });
  return NextResponse.json(updated);
}
