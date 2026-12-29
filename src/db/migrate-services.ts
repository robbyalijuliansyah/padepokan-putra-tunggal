import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { DEFAULT_SERVICES } from "../lib/service-defaults";

config({ path: ".env.local" });
config({ path: ".env" });

/**
 * Migrasi aman & non-destruktif untuk fitur Produk + Jasa:
 * 1. Menambahkan nilai enum 'wa_service' pada cta_action_type (idempoten).
 * 2. Menambahkan kolom nullable service_interest pada cta_logs (idempoten).
 * 3. Membuat tabel services & index-nya bila belum ada.
 * 4. Menambahkan seed 2 layanan faktual dengan ON CONFLICT DO NOTHING.
 *
 * Tidak menghapus tabel, tidak mengubah/menimpa data stok, testimoni, atau site_settings yang sudah ada.
 */
async function migrateServices() {
  const url =
    process.env.DATABASE_URL_UNPOOLED?.trim() ||
    process.env.DATABASE_URL?.trim();

  if (!url) {
    throw new Error(
      "DATABASE_URL_UNPOOLED atau DATABASE_URL belum ditemukan di .env.local / .env."
    );
  }

  const sql = neon(url);

  console.log("1. Memastikan nilai enum 'wa_service' pada cta_action_type...");
  await sql`
    ALTER TYPE cta_action_type ADD VALUE IF NOT EXISTS 'wa_service'
  `;

  console.log("2. Memastikan kolom nullable service_interest pada cta_logs...");
  await sql`
    ALTER TABLE cta_logs
    ADD COLUMN IF NOT EXISTS service_interest text
  `;

  console.log("3. Memastikan tabel services & index tersedia...");
  await sql`
    CREATE TABLE IF NOT EXISTS services (
      id serial PRIMARY KEY,
      title varchar(160) NOT NULL,
      slug varchar(180) NOT NULL UNIQUE,
      service_type varchar(64) NOT NULL,
      short_description varchar(300) NOT NULL,
      description text NOT NULL,
      process_note text NOT NULL DEFAULT '',
      is_active boolean NOT NULL DEFAULT true,
      sort_order integer NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS services_active_sort_idx
    ON services (is_active, sort_order)
  `;

  console.log("4. Seed idempoten 2 layanan jasa faktual (ON CONFLICT DO NOTHING)...");
  for (const item of DEFAULT_SERVICES) {
    await sql`
      INSERT INTO services (
        title,
        slug,
        service_type,
        short_description,
        description,
        process_note,
        is_active,
        sort_order
      )
      VALUES (
        ${item.title},
        ${item.slug},
        ${item.serviceType},
        ${item.shortDescription},
        ${item.description},
        ${item.processNote},
        ${item.isActive},
        ${item.sortOrder}
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  console.log("Migrasi layanan jasa selesai dengan aman (non-destruktif).");
}

migrateServices()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Migrasi layanan jasa gagal:", err);
    process.exit(1);
  });
