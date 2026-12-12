"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function deleteListing(id: string) {
  const s = await getSession();
  if (!s) return;
  const l = await prisma.listing.findUnique({ where: { id }, select: { userId: true } });
  if (!l || (l.userId !== s.uid && s.role !== "ADMIN")) return;
  await prisma.listing.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function setListingStatus(id: string, status: "ACTIVE" | "HIDDEN" | "PENDING") {
  const s = await getSession();
  if (!s || s.role !== "ADMIN") return;
  await prisma.listing.update({ where: { id }, data: { status } });
  revalidatePath("/", "layout");
}
