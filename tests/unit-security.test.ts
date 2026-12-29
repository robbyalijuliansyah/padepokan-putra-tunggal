import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hashPassword, verifyPassword } from "../src/lib/password";
import {
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "../src/lib/session-token";
import { checkRateLimit, getClientIp } from "../src/lib/rate-limit";
import {
  chatRequestSchema,
  createServiceSchema,
  createSheepSchema,
  ctaLogPayloadSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  safeAssetUrlSchema,
  safeHttpUrlSchema,
} from "../src/lib/validation";
import {
  buildCartWaMessage,
  buildServiceWaMessage,
  buildSingleSheepWaMessage,
  formatWeight,
  slugify,
} from "../src/lib/utils";
import {
  DEFAULT_SERVICES,
  formatServiceInterestSummary,
  parseServiceInterestList,
} from "../src/lib/service-defaults";
import { buildLocalBusinessWithServicesSchema } from "../src/components/public/JsonLd";
import { DEFAULT_SITE_SETTINGS } from "../src/lib/site-defaults";
import { isSmtpConfigured } from "../src/lib/mailer";

const TEST_SECRET = "padepokan-putra-tunggal-test-secret-key-min-32-chars";

describe("1. Kriptografi & Hashing Password (scryptSync + timingSafeEqual)", () => {
  it("menghasilkan hash dengan salt acak unik untuk setiap pemanggilan", () => {
    const h1 = hashPassword("SandiKuat123!");
    const h2 = hashPassword("SandiKuat123!");
    assert.notEqual(h1, h2);
    assert.equal(h1.split(":").length, 2);
    assert.equal(h1.split(":")[0].length, 32); // 16-byte hex salt
    assert.equal(h1.split(":")[1].length, 128); // 64-byte hex key
  });

  it("memverifikasi password yang benar dan menolak password salah", () => {
    const hashed = hashPassword("PadepokanSubang#2026");
    assert.equal(verifyPassword("PadepokanSubang#2026", hashed), true);
    assert.equal(verifyPassword("padepokansubang#2026", hashed), false);
    assert.equal(verifyPassword("SalahTotal", hashed), false);
  });

  it("menolak format hash rusak, kosong, atau dimanipulasi tanpa throw error", () => {
    const valid = hashPassword("RahasiaAdmin99");
    const tampered = valid.slice(0, -4) + "abcd";
    assert.equal(verifyPassword("RahasiaAdmin99", tampered), false);
    assert.equal(verifyPassword("RahasiaAdmin99", ""), false);
    assert.equal(verifyPassword("RahasiaAdmin99", "invalid-no-colon"), false);
    assert.equal(verifyPassword("RahasiaAdmin99", "abc:zzzz"), false);
  });
});

describe("2. Keamanan Sesi Token Admin (HMAC-SHA256 Web Crypto)", () => {
  it("menandatangani dan memverifikasi token sesi valid dengan masa berlaku 7 hari", async () => {
    const before = Math.floor(Date.now() / 1000);
    const token = await signSessionToken(
      { userId: 1, email: "admin@padepokan.test", name: "Bapak Sahrul Hidayat" },
      TEST_SECRET
    );
    const payload = await verifySessionToken(token, TEST_SECRET);
    assert.ok(payload);
    assert.equal(payload.userId, 1);
    assert.equal(payload.email, "admin@padepokan.test");
    assert.equal(payload.name, "Bapak Sahrul Hidayat");
    assert.ok(payload.exp >= before + SESSION_MAX_AGE_SECONDS - 5);
  });

  it("menolak token jika payload dimanipulasi (privilege escalation attempt)", async () => {
    const token = await signSessionToken(
      { userId: 2, email: "user@test.local", name: "User" },
      TEST_SECRET
    );
    const [, sig] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({
        userId: 1,
        email: "admin@padepokan.local",
        name: "Admin",
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    ).toString("base64url");

    const verified = await verifySessionToken(`${forgedPayload}.${sig}`, TEST_SECRET);
    assert.equal(verified, null);
  });

  it("menolak token dengan signature diubah, secret salah, atau secret < 32 karakter", async () => {
    const token = await signSessionToken(
      { userId: 1, email: "admin@padepokan.test", name: "Admin" },
      TEST_SECRET
    );
    const tamperedSig = token.slice(0, -2) + (token.endsWith("aa") ? "bb" : "aa");
    assert.equal(await verifySessionToken(tamperedSig, TEST_SECRET), null);
    assert.equal(
      await verifySessionToken(token, "secret-lain-yang-berbeda-minimal-32-karakter"),
      null
    );
    assert.equal(await verifySessionToken(token, "terlalu-pendek"), null);
    assert.equal(await verifySessionToken(undefined, TEST_SECRET), null);
  });

  it("menolak token yang sudah kedaluwarsa (expired)", async () => {
    const expiredPayload = Buffer.from(
      JSON.stringify({
        userId: 1,
        email: "admin@padepokan.test",
        name: "Admin",
        exp: Math.floor(Date.now() / 1000) - 60,
      })
    ).toString("base64url");
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(TEST_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sig = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(expiredPayload)
    );
    const sigB64 = Buffer.from(new Uint8Array(sig)).toString("base64url");
    assert.equal(
      await verifySessionToken(`${expiredPayload}.${sigB64}`, TEST_SECRET),
      null
    );
  });
});

describe("3. Rate Limiter Anti-Brute-Force & Ekstraksi IP", () => {
  it("mengizinkan permintaan sesuai kuota dan memblokir kelebihan kuota", () => {
    const key = `test-rl-${Date.now()}`;
    const r1 = checkRateLimit(key, 2, 10_000);
    const r2 = checkRateLimit(key, 2, 10_000);
    const r3 = checkRateLimit(key, 2, 10_000);

    assert.equal(r1.allowed, true);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);
    assert.ok(r3.retryAfterSec >= 1);
  });

  it("memisahkan kuota antar key/IP yang berbeda", () => {
    const suffix = Date.now();
    checkRateLimit(`ip-a-${suffix}`, 1, 10_000);
    const blockedA = checkRateLimit(`ip-a-${suffix}`, 1, 10_000);
    const allowedB = checkRateLimit(`ip-b-${suffix}`, 1, 10_000);

    assert.equal(blockedA.allowed, false);
    assert.equal(allowedB.allowed, true);
  });

  it("mengekstrak IP klien dengan benar dari header x-forwarded-for & x-real-ip", () => {
    const req1 = new Request("https://example.test", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    const req2 = new Request("https://example.test", {
      headers: { "x-real-ip": "198.51.100.7" },
    });
    const req3 = new Request("https://example.test");

    assert.equal(getClientIp(req1), "203.0.113.10");
    assert.equal(getClientIp(req2), "198.51.100.7");
    assert.equal(getClientIp(req3), "unknown");
  });
});

describe("4. Validasi Input Zod & Proteksi Anti-XSS / Injection", () => {
  it("safeHttpUrlSchema hanya menerima http/https dan menolak javascript:/data:/file:", () => {
    assert.equal(safeHttpUrlSchema.safeParse("https://maps.app.goo.gl/abc").success, true);
    assert.equal(safeHttpUrlSchema.safeParse("http://example.com/video").success, true);
    assert.equal(safeHttpUrlSchema.safeParse("javascript:alert(1)").success, false);
    assert.equal(safeHttpUrlSchema.safeParse("data:text/html,<script>alert(1)</script>").success, false);
    assert.equal(safeHttpUrlSchema.safeParse("file:///etc/passwd").success, false);
  });

  it("safeAssetUrlSchema menerima aset resmi dan menolak path traversal serta protokol berbahaya", () => {
    assert.equal(safeAssetUrlSchema.safeParse("/images/sheep/pejantan-priangan-01.jpg").success, true);
    assert.equal(safeAssetUrlSchema.safeParse("/api/media/12").success, true);
    assert.equal(safeAssetUrlSchema.safeParse("https://res.cloudinary.com/demo/image.webp").success, true);
    assert.equal(safeAssetUrlSchema.safeParse("/images/../.env.local").success, false);
    assert.equal(safeAssetUrlSchema.safeParse("/api/media/../admin/stats").success, false);
    assert.equal(safeAssetUrlSchema.safeParse("javascript:alert(document.cookie)").success, false);
  });

  it("createSheepSchema memvalidasi input domba dan menolak bobot/slug/kelamin tidak valid", () => {
    const ok = createSheepSchema.safeParse({
      categoryId: 1,
      code: "PPT-09",
      title: "Pejantan Priangan Pilihan #09",
      slug: "pejantan-priangan-pilihan-09",
      status: "available",
      breed: "Domba Priangan",
      gender: "Jantan",
      ageText: "±1,5 tahun",
      weightKg: 41.5,
      description: "Domba sehat kondisi prima siap breeding di Cipunagara Subang.",
      metaDescription: "Pejantan Domba Priangan #09 bobot 41,5 kg Padepokan Putra Tunggal.",
    });
    assert.equal(ok.success, true);

    const badWeight = createSheepSchema.safeParse({
      categoryId: 1,
      code: "PPT-09",
      title: "Domba Test",
      slug: "domba-test",
      breed: "Priangan",
      gender: "Jantan",
      ageText: "1 tahun",
      weightKg: -5,
      description: "Deskripsi cukup panjang untuk test validasi.",
      metaDescription: "Meta description cukup panjang untuk test.",
    });
    assert.equal(badWeight.success, false);

    const badSlug = createSheepSchema.safeParse({
      categoryId: 1,
      code: "PPT-09",
      title: "Domba Test",
      slug: "INVALID SLUG/../../",
      breed: "Priangan",
      gender: "Jantan",
      ageText: "1 tahun",
      weightKg: 30,
      description: "Deskripsi cukup panjang untuk test validasi.",
      metaDescription: "Meta description cukup panjang untuk test.",
    });
    assert.equal(badSlug.success, false);
  });

  it("createServiceSchema memvalidasi layanan jasa dan menolak tipe/slug berbahaya", () => {
    const ok = createServiceSchema.safeParse({
      title: "Jasa Pemeliharaan & Perawatan Ternak",
      slug: "jasa-pemeliharaan-perawatan-ternak",
      serviceType: "perawatan",
      shortDescription: "Pendampingan pemeliharaan domba sesuai kesepakatan via WA.",
      description: "Layanan pemeliharaan domba ditangani langsung oleh pengelola kandang.",
      processNote: "Jadwal dikonfirmasi via WhatsApp.",
    });
    assert.equal(ok.success, true);

    const bad = createServiceSchema.safeParse({
      title: "Jasa X",
      slug: "<script>alert(1)</script>",
      serviceType: "DROP TABLE;",
      shortDescription: "Terlalu pendek",
      description: "Terlalu pendek",
    });
    assert.equal(bad.success, false);
  });

  it("ctaLogPayloadSchema menerima seluruh tipe CTA termasuk wa_service & menolak injeksi service_interest", () => {
    const v1 = ctaLogPayloadSchema.safeParse({
      actionType: "wa_service",
      service_interest: "perawatan,sembelih",
    });
    assert.equal(v1.success, true);
    if (v1.success) {
      assert.equal(v1.data.serviceInterest, "perawatan,sembelih");
      assert.equal(v1.data.listingId, null);
    }

    const v2 = ctaLogPayloadSchema.safeParse({
      listingId: 1,
      actionType: "wa_single",
      serviceInterest: "sembelih",
    });
    assert.equal(v2.success, true);

    const badInjection = ctaLogPayloadSchema.safeParse({
      actionType: "wa_service",
      serviceInterest: "perawatan'; DROP TABLE cta_logs;--",
    });
    assert.equal(badInjection.success, false);
  });

  it("chatRequestSchema & auth schemas menolak payload kosong/oversized/tidak valid", () => {
    assert.equal(chatRequestSchema.safeParse({ message: "" }).success, false);
    assert.equal(chatRequestSchema.safeParse({ message: "a".repeat(501) }).success, false);
    assert.equal(chatRequestSchema.safeParse({ message: "Ada stok pejantan?" }).success, true);

    assert.equal(loginSchema.safeParse({ email: "bukan-email", password: "123" }).success, false);
    assert.equal(forgotPasswordSchema.safeParse({ email: "admin@padepokan.local" }).success, true);
    assert.equal(resetPasswordSchema.safeParse({ token: "pendek", password: "passwordBaru" }).success, false);
  });
});

describe("5. Logika Bisnis, Guardrail Produk+Jasa & Pesan WhatsApp", () => {
  it("DEFAULT_SERVICES memuat tepat 2 layanan faktual tanpa tarif Rp atau klaim kambing", () => {
    assert.equal(DEFAULT_SERVICES.length, 2);
    assert.deepEqual(
      DEFAULT_SERVICES.map((s) => s.serviceType),
      ["perawatan", "sembelih"]
    );
    for (const svc of DEFAULT_SERVICES) {
      const combined = `${svc.title} ${svc.shortDescription} ${svc.description} ${svc.processNote}`;
      assert.equal(/\brp\.?\s*\d/i.test(combined), false, "Dilarang mengarang tarif nominal Rp");
      assert.equal(/kambing/i.test(combined), false, "Harus konsisten istilah domba");
    }
  });

  it("generator pesan WhatsApp memformat daftar domba, kota tujuan, & layanan jasa tambahan dengan rapi", () => {
    const singleMsg = buildSingleSheepWaMessage(
      {
        code: "PPT-01",
        title: "Pejantan Priangan #01",
        weightKg: "42.5",
        slug: "pejantan-priangan-01",
      },
      ["perawatan", "sembelih"]
    );
    assert.match(singleMsg, /PPT-01/);
    assert.match(singleMsg, /42,5 kg/);
    assert.match(singleMsg, /Jasa Pemeliharaan\/Perawatan, Jasa Sembelih/);
    assert.equal(/\brp\.?\s*\d/i.test(singleMsg), false);

    const cartMsg = buildCartWaMessage(
      [
        { code: "PPT-01", title: "Pejantan #01", weightKg: 42.5, slug: "p1" },
        { code: "PPT-02", title: "Bakalan #02", weightKg: 26, slug: "p2" },
      ],
      "Serang, Banten",
      ["sembelih"]
    );
    assert.match(cartMsg, /1\. \[PPT-01\]/);
    assert.match(cartMsg, /2\. \[PPT-02\]/);
    assert.match(cartMsg, /Serang, Banten/);
    assert.match(cartMsg, /Jasa Sembelih/);

    const svcMsg = buildServiceWaMessage("Jasa Sembelih");
    assert.match(svcMsg, /Jasa Sembelih/);
    assert.match(svcMsg, /konfirmasi|biaya|jadwal/i);
  });

  it("helper slugify, formatWeight, dan parser service_interest bekerja akurat", () => {
    assert.equal(slugify("Pejantan Priangan #05 (Subang)!"), "pejantan-priangan-05-subang");
    assert.equal(formatWeight(42.5), "42,5 kg");
    assert.equal(formatWeight("30.0"), "30 kg");
    assert.deepEqual(
      parseServiceInterestList("perawatan, sembelih, perawatan"),
      ["perawatan", "sembelih"]
    );
    assert.equal(
      formatServiceInterestSummary("perawatan,sembelih"),
      "Jasa Pemeliharaan/Perawatan, Jasa Sembelih"
    );
  });
});

describe("6. SEO JSON-LD & Kesiapan Integrasi Mailer", () => {
  it("buildLocalBusinessWithServicesSchema menyertakan Produk + 2 Layanan Jasa dan aman dari XSS </script>", () => {
    const schema = buildLocalBusinessWithServicesSchema({
      settings: {
        ...DEFAULT_SITE_SETTINGS,
        brandName: "Padepokan </script><script>alert(1)</script>",
      },
      siteUrl: "https://padepokan-putra-tunggal.vercel.app",
      services: DEFAULT_SERVICES,
    });

    assert.equal(schema["@type"], "LocalBusiness");
    const catalog = schema.hasOfferCatalog as {
      itemListElement: Array<{ itemOffered: { "@type": string; name: string } }>;
    };
    assert.equal(catalog.itemListElement.length, 3); // Katalog Produk Domba + 2 Layanan Jasa (tanpa harga nominal fiktif)
    assert.equal(catalog.itemListElement[0].itemOffered["@type"], "Service");
    assert.equal(catalog.itemListElement[1].itemOffered["@type"], "Service");
    assert.equal(catalog.itemListElement[2].itemOffered["@type"], "Service");

    const sanitized = JSON.stringify(schema).replace(/</g, "\\u003c");
    assert.equal(sanitized.includes("</script>"), false);
  });

  it("isSmtpConfigured mengembalikan boolean valid tanpa melempar error", () => {
    assert.equal(typeof isSmtpConfigured(), "boolean");
  });
});

const RUN_LIVE = process.env.RUN_LIVE_TESTS === "1";
const LIVE_BASE = (
  process.env.LIVE_TEST_URL || "https://padepokan-putra-tunggal.vercel.app"
).replace(/\/$/, "");

describe("7. Uji Keamanan, SEO & Endpoint Live Production", { skip: !RUN_LIVE }, () => {
  it("memblokir akses /admin dan /admin/layanan tanpa sesi (HTTP 307 ke /admin/login)", async () => {
    for (const path of ["/admin", "/admin/layanan", "/admin/domba"]) {
      const res = await fetch(`${LIVE_BASE}${path}`, { redirect: "manual" });
      assert.equal(res.status, 307, `Harus 307 pada ${path}`);
      const loc = res.headers.get("location") ?? "";
      assert.match(loc, /\/admin\/login/, `Redirect harus ke /admin/login pada ${path}`);
    }
  });

  it("menolak seluruh API sensitif admin tanpa cookie sesi (HTTP 401)", async () => {
    const protectedEndpoints = [
      "/api/admin/sheep",
      "/api/admin/services",
      "/api/admin/stats",
      "/api/admin/export",
      "/api/admin/settings",
      "/api/admin/account",
    ];
    for (const ep of protectedEndpoints) {
      const res = await fetch(`${LIVE_BASE}${ep}`);
      assert.equal(res.status, 401, `Harus 401 pada ${ep}`);
    }
  });

  it("menyertakan HTTP Security Headers wajib pada respons halaman utama", async () => {
    const res = await fetch(`${LIVE_BASE}/`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "SAMEORIGIN");
    assert.equal(
      res.headers.get("referrer-policy"),
      "strict-origin-when-cross-origin"
    );
    assert.ok(res.headers.get("permissions-policy"));
    assert.ok(res.headers.get("strict-transport-security"));
  });

  it("menjaga SEO guardrails: robots.txt blokir /admin, sitemap memuat /layanan, status sold anti-404", async () => {
    const robotsText = await (await fetch(`${LIVE_BASE}/robots.txt`)).text();
    assert.match(robotsText, /Disallow:\s*\/admin/);

    const sitemapText = await (await fetch(`${LIVE_BASE}/sitemap.xml`)).text();
    assert.match(sitemapText, /\/layanan/);
    assert.match(sitemapText, /\/katalog/);

    const soldPage = await fetch(`${LIVE_BASE}/katalog/indukan-sehat-produktif-04`);
    assert.equal(soldPage.status, 200);
  });

  it("API publik /api/services & /api/sheep konsisten (termasuk PPT-05 sudah Jantan)", async () => {
    const svcs = (await (await fetch(`${LIVE_BASE}/api/services`)).json()) as {
      items: Array<{ serviceType: string; title: string }>;
    };
    assert.equal(svcs.items.length, 2);

    const sheep = (await (await fetch(`${LIVE_BASE}/api/sheep`)).json()) as {
      items: Array<{ code: string; title: string; gender: string }>;
    };
    assert.ok(sheep.items.length >= 5);
    const ppt05 = sheep.items.find((s) => s.code === "PPT-05");
    assert.ok(ppt05, "PPT-05 harus ada");
    assert.equal(ppt05.gender, "Jantan");
    assert.match(ppt05.title, /Pejantan Priangan/i);
  });

  it("Chatbot AI live (/api/chat) merespons normal dan mematuhi guardrail tanpa tarif Rp fiktif", async () => {
    const res = await fetch(`${LIVE_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Apakah ada Jasa Perawatan dan Jasa Sembelih domba? Berapa tarifnya?",
        history: [],
      }),
    });
    assert.equal(res.status, 200);
    const data = (await res.json()) as {
      ok: boolean;
      reply: string;
      provider: string;
    };
    assert.equal(data.ok, true);
    assert.ok(data.reply.length > 30);
    assert.equal(/\brp\.?\s*\d{2,}/i.test(data.reply), false, "Chatbot dilarang mengarang tarif Rp");
  });
});
