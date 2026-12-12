export const PRIVATE_BLOB_PREFIX = "private-blob:";

function isPrivateBlobUrl(image: string) {
  return /^https:\/\/[^/]+\.private\.blob\.vercel-storage\.com\//i.test(image);
}

export function listingImageSrc(listingId: string, index: number, image: string) {
  if (image.startsWith(PRIVATE_BLOB_PREFIX) || isPrivateBlobUrl(image)) {
    return `/api/listings/${encodeURIComponent(listingId)}/images/${index}`;
  }
  return image;
}

export function isPrivateBlobReference(image: string) {
  return image.startsWith(PRIVATE_BLOB_PREFIX) || isPrivateBlobUrl(image);
}
