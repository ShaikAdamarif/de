import { neon, Pool } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import "dotenv/config";

const __dirname = dirname(fileURLToPath(import.meta.url));

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}
const sql = neon(url);
const pool = new Pool({ connectionString: url });


const schema = readFileSync(join(__dirname, "schema.sql"), "utf8");

const seedServices = [
  { title: "Photo Editing", features: ["Background Remove", "HD Enhance", "Face Retouch", "Color Correction"], price: "Starting ₹99", sort_order: 1 },
  { title: "Video Editing", features: ["Reels Editing", "YouTube Videos", "Cinematic Effects", "Shorts Editing"], price: "Starting ₹399", sort_order: 2 },
  { title: "YouTube Thumbnail", features: ["Gaming Thumbnail", "Vlog Thumbnail", "Podcast Thumbnail"], price: "Starting ₹149", sort_order: 3 },
  { title: "Brand Logo Design", features: ["Modern Logos", "Minimal Logos", "Gaming Logos"], price: "Starting ₹499", sort_order: 4 },
  { title: "Business Card Design", features: ["Professional Cards", "Visiting Cards", "Digital Cards"], price: "Starting ₹299", sort_order: 5 },
  { title: "Special Occasion Cards", features: ["Birthday Cards", "Wedding Invitations", "Festival Posters", "Anniversary Designs"], price: "Starting ₹299", sort_order: 6 },
  { title: "Custom Designs", features: ["Posters", "Banners", "Social Media Posts"], price: "Starting ₹249", sort_order: 7 },
];

async function run() {
  console.log("→ Applying schema…");
  await pool.query(schema);


  const email = process.env.ADMIN_EMAIL || "admin@bestie.local";
  const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const hash = await bcrypt.hash(password, 10);
  console.log(`→ Upserting admin user ${email}…`);
  await sql`INSERT INTO users (email, password_hash, role) VALUES (${email}, ${hash}, 'admin')
    ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`;

  const existing = (await sql`SELECT COUNT(*)::int AS c FROM services`);
  if (existing[0].c === 0) {
    console.log("→ Seeding services…");
    for (const s of seedServices) {
      await sql`INSERT INTO services (title, features, price, sort_order)
        VALUES (${s.title}, ${JSON.stringify(s.features)}::jsonb, ${s.price}, ${s.sort_order})`;
    }
  } else {
    console.log(`→ ${existing[0].c} services already exist, skipping seed.`);
  }

  console.log("✓ Done.");
}

run().catch((e) => { console.error(e); process.exit(1); });
