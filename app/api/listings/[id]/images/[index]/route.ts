import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { isPrivateBlobReference, PRIVATE_BLOB_PREFIX } from "@/lib/images";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string; index: string } },
) {
  const index = Number(params.index);
  if (!Number.isSafeInteger(index) || index < 0) {
    return new NextResponse("Not found", { status: 404 });
  }

  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    select: { images: true, status: true, userId: true },
  });
  const image = listing?.images[index];
  if (!listing || !image || !isPrivateBlobReference(image)) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (listing.status !== "ACTIVE") {
    const user = await getUser();
    if (!user || (user.id !== listing.userId && user.role !== "ADMIN")) {
      return new NextResponse("Not found", { status: 404 });
    }
  }

  const blobPath = image.startsWith(PRIVATE_BLOB_PREFIX) ? image.slice(PRIVATE_BLOB_PREFIX.length) : image;
  try {
    const blob = await get(blobPath, { access: "private" });
    if (!blob || blob.statusCode !== 200) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(blob.stream, {
      headers: {
        "Content-Type": blob.blob.contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Image storage is unavailable", { status: 502 });
  }
}
