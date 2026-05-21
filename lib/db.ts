import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  // Don't throw at import time during build — only when actually used
  console.warn("DATABASE_URL is not set");
}

export const sql = neon(process.env.DATABASE_URL || "");

export type Service = {
  id: number;
  title: string;
  features: string[];
  price: string;
  sort_order: number;
};

export async function getServices(): Promise<Service[]> {
  const rows = await sql`SELECT id, title, features, price, sort_order FROM services ORDER BY sort_order ASC, id ASC`;
  return rows as Service[];
}
