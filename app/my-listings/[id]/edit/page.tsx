import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import PostForm from "@/components/PostForm";

export const metadata = { title: "Edit ad" };
export const dynamic = "force-dynamic";

export default async function EditListingPage({ params }: { params: { id: string } }) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/my-listings/${params.id}/edit`)}`);

  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      userId: true,
      type: true,
      name: true,
      detail: true,
      category: true,
      subcategory: true,
      state: true,
      city: true,
      area: true,
      latitude: true,
      longitude: true,
      price: true,
      images: true,
    },
  });
  if (!listing || listing.userId !== user.id) notFound();

  return (
    <div className="postwrap">
      <h1 style={{ fontSize: 34 }}>Edit ad</h1>
      <p className="meta">Update your listing details, location, price or photos.</p>
      <div style={{ marginTop: 20 }}>
        <PostForm listing={{
          id: listing.id,
          type: listing.type,
          name: listing.name,
          detail: listing.detail,
          category: listing.category,
          subcategory: listing.subcategory,
          state: listing.state,
          city: listing.city,
          area: listing.area,
          latitude: listing.latitude,
          longitude: listing.longitude,
          price: listing.price,
          images: listing.images,
        }} />
      </div>
    </div>
  );
}
