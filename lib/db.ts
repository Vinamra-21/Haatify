import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
const databaseUrl = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("Set DATABASE_URL or DATABASE_URL_POOLED to connect to the database.");

export const prisma = g.prisma ?? new PrismaClient({ datasources: { db: { url: databaseUrl } } });
if (process.env.NODE_ENV !== "production") g.prisma = prisma;
