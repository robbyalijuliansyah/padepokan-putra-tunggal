import {
  getActiveServices,
  getCategoriesWithCounts,
  getPublicSheepList,
  getSiteSettings,
  type PublicSheepCard,
} from "@/db/queries";
import type { Service } from "@/db/schema";
import { STATUS_LABEL, formatWeight } from "./utils";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRecommendation {
  code: string;
  title: string;
  slug: string;
  summary: string;
  status: string;
}

export interface ChatReplyResult {
  reply: string;
  provider: "gemini" | "groq" | "neon-gateway" | "openai" | "smart-local";
  recommendations: ChatRecommendation[];
  links: Array<{ label: string; href: string }>;
}

function buildSystemPrompt(
  brandName: string,
  ownerName: string,
  address: string,
  whatsappDisplay: string,
  mapsUrl: string,
  categoriesSummary: string,
  servicesSummary: string,
  stockLines: string
): string {
  return [
    `Kamu adalah Asisten Pelanggan resmi untuk "${brandName}" milik ${ownerName}.`,
    `Alamat kandang: ${address}. Google Maps: ${mapsUrl}. WhatsApp resmi: ${whatsappDisplay}.`,
    `Model bisnis: menggabungkan PRODUK (ternak domba) dan LAYANAN JASA (Jasa Pemeliharaan & Perawatan Ternak, serta Jasa Sembelih) berbasis katalog digital dan reservasi WhatsApp-first.`,
    "",
    "ATURAN WAJIB (TIDAK BOLEH DILANGGAR):",
    "1. Jawab dalam bahasa Indonesia yang sopan, hangat, natural khas UMKM peternakan (ringkas 2–5 kalimat atau poin singkat agar nyaman dibaca di HP).",
    "2. DILARANG KERAS mengarang harga produk (Rp), tarif jasa (Rp), durasi kontrak penitipan spesifik, spesifikasi teknis pemotongan, nama paket tambahan, atau stok domba di luar data resmi di bawah. Untuk harga, biaya jasa, durasi, jadwal, dan teknis pelaksanaan, selalu arahkan konfirmasi langsung via WhatsApp resmi Bapak Sahrul Hidayat.",
    "3. Pertahankan istilah hewan hanya sebagai DOMBA; dilarang mengklaim stok kambing atau hewan lain.",
    "4. Pengiriman & Reservasi: tidak memakai checkout otomatis maupun ekspedisi paket reguler karena domba adalah hewan hidup. Melayani ambil langsung di kandang Cipunagara Subang serta pengiriman dalam dan luar kota (berpengalaman kirim hingga luar provinsi seperti Banten) dengan ongkir & jadwal armada disepakati lewat WhatsApp.",
    "5. Pembayaran: setelah sepakat di WhatsApp tersedia opsi COD (sesuai kesepakatan), Transfer Bank, atau DANA (DP maupun pelunasan).",
    "6. Jika merekomendasikan domba, selalu sebutkan KODE, NAMA, BOBOT, dan STATUS persis dari data stok live di bawah. Jika ditanya layanan jasa, hanya bahas layanan yang tercantum pada daftar LAYANAN JASA AKTIF di bawah.",
    "",
    `KATEGORI PRODUK TERSEDIA:\n${categoriesSummary || "- Breeding / Pejantan\n- Pembesaran\n- Paket Aqiqah / Qurban"}`,
    "",
    `LAYANAN JASA AKTIF (DATA LIVE DATABASE):\n${servicesSummary || "- Jasa Pemeliharaan & Perawatan Ternak\n- Jasa Sembelih"}`,
    "",
    `DATA STOK DOMBA LIVE DARI DATABASE:\n${stockLines || "Belum ada data stok terdaftar."}`,
  ].join("\n");
}

function pickRelevantSheep(
  message: string,
  allSheep: PublicSheepCard[]
): PublicSheepCard[] {
  const q = message.toLowerCase();
  const available = allSheep.filter((s) => s.status === "available");

  // Cek apakah pengguna menyebut kode spesifik (mis. PPT-01)
  const byCode = allSheep.filter((s) =>
    q.includes(s.code.toLowerCase())
  );
  if (byCode.length > 0) return byCode.slice(0, 3);

  let pool = available.length > 0 ? available : allSheep;

  if (/pejantan|breeding|indukan|kawin|bibit/.test(q)) {
    const filtered = pool.filter(
      (s) =>
        s.categorySlug.includes("breeding") ||
        /pejantan|indukan|breeding/i.test(s.title)
    );
    if (filtered.length > 0) pool = filtered;
  } else if (/pembesaran|bakalan|gemuk|penggemukan/.test(q)) {
    const filtered = pool.filter(
      (s) =>
        s.categorySlug.includes("pembesaran") ||
        /bakalan|pembesaran/i.test(s.title)
    );
    if (filtered.length > 0) pool = filtered;
  } else if (/aqiqah|akikah|qurban|kurban|potong/.test(q)) {
    const filtered = pool.filter(
      (s) =>
        s.categorySlug.includes("aqiqah") ||
        /aqiqah|qurban/i.test(s.title)
    );
    if (filtered.length > 0) pool = filtered;
  } else if (/betina/.test(q)) {
    const filtered = pool.filter((s) => s.gender.toLowerCase() === "betina");
    if (filtered.length > 0) pool = filtered;
  } else if (/jantan/.test(q)) {
    const filtered = pool.filter((s) => s.gender.toLowerCase() === "jantan");
    if (filtered.length > 0) pool = filtered;
  }

  // Filter berdasarkan kata kunci stok/rekomendasi/beli/cari
  if (
    /stok|tersedia|rekomendasi|domba|pejantan|indukan|bakalan|aqiqah|qurban|katalog|cari|beli|bobot|kg|jantan|betina|priangan|garut/.test(
      q
    )
  ) {
    return pool.slice(0, 3);
  }

  return [];
}

let cachedGeminiModel: string | null = null;

async function discoverGeminiModel(apiKey: string): Promise<string | null> {
  if (cachedGeminiModel) return cachedGeminiModel;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      { signal: controller.signal }
    );
    if (!res.ok) {
      console.warn(`Gemini listModels returned HTTP ${res.status}`);
      return null;
    }
    const data = (await res.json()) as {
      models?: Array<{
        name?: string;
        supportedGenerationMethods?: string[];
      }>;
    };
    const usable = (data.models ?? [])
      .filter((m) =>
        m.supportedGenerationMethods?.includes("generateContent")
      )
      .map((m) => (m.name ?? "").replace(/^models\//, ""))
      .filter(Boolean);

    const picked =
      usable.find(
        (n) =>
          /flash-lite/i.test(n) &&
          !/embedding|tts|image|audio|thinking/i.test(n)
      ) ||
      usable.find(
        (n) =>
          /gemini-.*flash/i.test(n) &&
          !/embedding|tts|image|audio|thinking/i.test(n)
      ) ||
      usable.find((n) => /gemini/i.test(n)) ||
      usable[0] ||
      null;

    if (picked) {
      cachedGeminiModel = picked;
      console.info(`Gemini auto-discovered model: ${picked}`);
    }
    return picked;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function callGemini(
  systemPrompt: string,
  history: ChatTurn[],
  message: string
): Promise<string | null> {
  const rawKey = process.env.GEMINI_API_KEY?.trim();
  const apiKey = rawKey?.replace(/^["']|["']$/g, "");
  if (!apiKey) return null;

  const preferred = process.env.GEMINI_MODEL?.trim();
  const candidates = Array.from(
    new Set(
      [
        preferred,
        cachedGeminiModel,
        "gemini-flash-lite-latest",
        "gemini-flash-latest",
      ].filter((m): m is string => Boolean(m))
    )
  );

  const contents = [
    ...history.map((turn) => ({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const tryModel = async (model: string): Promise<string | null> => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 22_000);

    try {
      const generationConfig: Record<string, unknown> = {
        temperature: 0.4,
        maxOutputTokens: 512,
      };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        console.warn(
          `Gemini model ${model} returned HTTP ${res.status}: ${errBody.slice(0, 160)}`
        );
        return null;
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const parts = data.candidates?.[0]?.content?.parts ?? [];
      const text = parts
        .map((p) => p.text ?? "")
        .join("")
        .trim();
      if (text) {
        cachedGeminiModel = model;
        return text;
      }
      return null;
    } catch (err) {
      console.warn(
        `Gemini model ${model} request error:`,
        err instanceof Error ? err.message : "unknown"
      );
      return null;
    } finally {
      clearTimeout(timeout);
    }
  };

  for (const model of candidates) {
    const result = await tryModel(model);
    if (result) return result;
  }

  // Auto-discover available model for this API key if default names returned 404
  const discovered = await discoverGeminiModel(apiKey);
  if (discovered && !candidates.includes(discovered)) {
    return tryModel(discovered);
  }

  return null;
}

async function callOpenAICompatible(params: {
  baseUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  history: ChatTurn[];
  message: string;
}): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const endpoint = `${params.baseUrl.replace(/\/$/, "")}/chat/completions`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${params.apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: params.model,
        temperature: 0.4,
        max_tokens: 320,
        messages: [
          { role: "system", content: params.systemPrompt },
          ...params.history.map((h) => ({ role: h.role, content: h.content })),
          { role: "user", content: params.message },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function buildSmartLocalReply(params: {
  message: string;
  brandName: string;
  ownerName: string;
  address: string;
  whatsappDisplay: string;
  mapsUrl: string;
  allSheep: PublicSheepCard[];
  matchedSheep: PublicSheepCard[];
  activeServices: Service[];
}): { reply: string; links: Array<{ label: string; href: string }> } {
  const q = params.message.toLowerCase();
  const availableCount = params.allSheep.filter(
    (s) => s.status === "available"
  ).length;
  const bookedCount = params.allSheep.filter(
    (s) => s.status === "booked"
  ).length;

  if (/^(halo|hai|hi|assalam|selamat|pagi|siang|sore|malam|permisi)/.test(q)) {
    return {
      reply: `Wa'alaikumsalam / Halo! Selamat datang di ${params.brandName}. Saat ini tercatat ${availableCount} domba berstatus Tersedia, serta layanan Jasa Pemeliharaan/Perawatan Ternak dan Jasa Sembelih. Anda sedang mencari produk domba atau layanan jasa?`,
      links: [
        { label: "Lihat Katalog", href: "/katalog" },
        { label: "Layanan Jasa", href: "/layanan" },
      ],
    };
  }

  if (/sembelih|jagal|potong/.test(q)) {
    const sembelih = params.activeServices.find((s) =>
      s.serviceType.toLowerCase().includes("sembelih")
    );
    return {
      reply: sembelih
        ? `${sembelih.title}: ${sembelih.shortDescription} Untuk konfirmasi biaya, jadwal, serta teknis pelaksanaannya, silakan hubungi langsung ${params.ownerName} via WhatsApp ${params.whatsappDisplay}.`
        : `Kami menyediakan Jasa Sembelih domba berdasarkan reservasi langsung. Rincian biaya, jadwal, dan teknis pelaksanaan dikonfirmasi via WhatsApp resmi ${params.ownerName} (${params.whatsappDisplay}).`,
      links: [
        { label: "Detail Layanan Jasa", href: "/layanan" },
        { label: "Pilih Domba di Katalog", href: "/katalog" },
      ],
    };
  }

  if (/perawatan|pemeliharaan|rawat|titip|layanan|jasa/.test(q)) {
    const listNames = params.activeServices.map((s) => `• ${s.title}`).join("\n");
    return {
      reply: `Selain produk ternak domba, ${params.brandName} melayani:\n${listNames || "• Jasa Pemeliharaan & Perawatan Ternak\n• Jasa Sembelih"}\n\nRincian biaya, jangka waktu, jadwal, dan teknis layanan dikonfirmasi langsung bersama ${params.ownerName} melalui WhatsApp ${params.whatsappDisplay}.`,
      links: [{ label: "Buka Halaman Layanan Jasa", href: "/layanan" }],
    };
  }

  if (/lokasi|alamat|kandang|dimana|di mana|maps|peta|subang|cipunagara|kunjung/.test(q)) {
    return {
      reply: `Kandang ${params.brandName} (${params.ownerName}) berlokasi di ${params.address}. Kunjungan langsung sangat dipersilakan — silakan konfirmasi jadwal dulu via WhatsApp ${params.whatsappDisplay}.`,
      links: [
        { label: "Buka Google Maps", href: params.mapsUrl },
        { label: "Halaman Kontak", href: "/kontak" },
      ],
    };
  }

  if (/kirim|ongkir|luar kota|banten|antar|ekspedisi|pengiriman|bandung|jakarta|bekasi|karawang|cikarang/.test(q)) {
    return {
      reply:
        "Kami melayani ambil langsung di kandang Cipunagara maupun pengiriman dalam dan luar kota (berpengalaman kirim hingga luar provinsi seperti Banten). Estimasi ongkos kirim dan jadwal armada disepakati langsung bersama admin via WhatsApp sesuai kota tujuan.",
      links: [{ label: "Info Pengiriman", href: "/tentang" }],
    };
  }

  if (/bayar|pembayaran|cod|dana|transfer|dp|rekening|cicil/.test(q)) {
    return {
      reply:
        "Setelah pilihan domba, harga, dan ongkir disepakati di WhatsApp, pembayaran DP atau pelunasan dapat dilakukan melalui COD (sesuai kesepakatan), Transfer Bank, atau DANA. Website ini tidak memproses transaksi otomatis agar komunikasi lebih aman dan transparan.",
      links: [{ label: "Info Prosedur DP", href: "/tentang" }],
    };
  }

  if (/harga|berapa|mahal|murah|kisaran|budget|biaya|tarif/.test(q)) {
    return {
      reply:
        "Harga domba menyesuaikan ras, bobot timbang terbaru, serta lokasi pengiriman, sehingga kami konfirmasikan langsung via WhatsApp agar akurat. Anda bisa masukkan beberapa domba ke Keranjang Minat lalu klik 'Tanyakan Semua via WA' untuk langsung mendapat rincian harga.",
      links: [{ label: "Pilih Domba di Katalog", href: "/katalog" }],
    };
  }

  if (params.matchedSheep.length > 0) {
    const listText = params.matchedSheep
      .map(
        (s) =>
          `• [${s.code}] ${s.title} (${s.breed}, ${formatWeight(s.weightKg)}, ${s.ageText}) — ${STATUS_LABEL[s.status]}`
      )
      .join("\n");

    return {
      reply: `Berikut stok yang sesuai dari database kandang kami (total ${availableCount} tersedia, ${bookedCount} dipesan DP):\n${listText}\n\nKlik kartu rekomendasi di bawah untuk melihat detail atau langsung tanya harga via WhatsApp.`,
      links: [{ label: "Lihat Semua Stok", href: "/katalog" }],
    };
  }

  return {
    reply: `Saat ini tersedia ${availableCount} domba siap pilih di ${params.brandName} (Breeding/Pejantan, Pembesaran, dan Paket Aqiqah/Qurban). Untuk pertanyaan khusus atau info harga terbaru, silakan lanjut chat langsung bersama admin kami di WhatsApp ${params.whatsappDisplay}.`,
    links: [
      { label: "Buka Katalog", href: "/katalog" },
      { label: "Kontak & Lokasi", href: "/kontak" },
    ],
  };
}

export async function generateGroundedChatReply(
  message: string,
  history: ChatTurn[]
): Promise<ChatReplyResult> {
  const [settings, categories, allSheep, activeServices] = await Promise.all([
    getSiteSettings(),
    getCategoriesWithCounts(),
    getPublicSheepList({ limit: 30 }),
    getActiveServices(),
  ]);

  const matchedSheep = pickRelevantSheep(message, allSheep);
  const recommendations: ChatRecommendation[] = matchedSheep.map((s) => ({
    code: s.code,
    title: s.title,
    slug: s.slug,
    summary: `${s.breed} • ${formatWeight(s.weightKg)} • ${s.ageText}`,
    status: STATUS_LABEL[s.status],
  }));

  const categoriesSummary = categories
    .map((c) => `- ${c.name} (${c.listingCount} listing): ${c.description}`)
    .join("\n");

  const servicesSummary = activeServices
    .map(
      (s) =>
        `- ${s.title} (tipe: ${s.serviceType}): ${s.shortDescription} | Alur: ${s.processNote}`
    )
    .join("\n");

  const stockLines = allSheep
    .slice(0, 20)
    .map(
      (s) =>
        `- [${s.code}] ${s.title} | Kategori: ${s.categoryName} | Ras: ${s.breed} | ${s.gender} | Umur: ${s.ageText} | Bobot: ${formatWeight(s.weightKg)} | Status: ${STATUS_LABEL[s.status]}`
    )
    .join("\n");

  const systemPrompt = buildSystemPrompt(
    settings.brandName,
    settings.ownerName,
    settings.address,
    settings.whatsappDisplay,
    settings.mapsUrl,
    categoriesSummary,
    servicesSummary,
    stockLines
  );

  const contextualLinks: Array<{ label: string; href: string }> = [];
  if (/lokasi|alamat|maps|peta/i.test(message)) {
    contextualLinks.push({ label: "Buka Google Maps", href: settings.mapsUrl });
  }
  if (/jasa|layanan|perawatan|pemeliharaan|rawat|titip|sembelih|potong/i.test(message)) {
    contextualLinks.push({ label: "Lihat Layanan Jasa", href: "/layanan" });
  }

  // 1. Google Gemini API (Gratis di Google AI Studio)
  const geminiText = await callGemini(systemPrompt, history, message);
  if (geminiText) {
    return {
      reply: geminiText,
      provider: "gemini",
      recommendations,
      links: contextualLinks,
    };
  }

  // 2. Groq API (Gratis super cepat, OpenAI-compatible)
  if (process.env.GROQ_API_KEY?.trim()) {
    const groqText = await callOpenAICompatible({
      baseUrl: "https://api.groq.com/openai/v1",
      apiKey: process.env.GROQ_API_KEY.trim(),
      model: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
      systemPrompt,
      history,
      message,
    });
    if (groqText) {
      return {
        reply: groqText,
        provider: "groq",
        recommendations,
        links: contextualLinks,
      };
    }
  }

  // 3. Neon AI Gateway (jika diaktifkan dengan kredit Neon)
  if (
    process.env.NEON_AI_GATEWAY_TOKEN?.trim() &&
    process.env.NEON_AI_GATEWAY_BASE_URL?.trim()
  ) {
    const neonText = await callOpenAICompatible({
      baseUrl: `${process.env.NEON_AI_GATEWAY_BASE_URL.trim().replace(/\/$/, "")}/v1`,
      apiKey: process.env.NEON_AI_GATEWAY_TOKEN.trim(),
      model:
        process.env.NEON_AI_MODEL?.trim() ||
        "databricks-meta-llama-3-3-70b-instruct",
      systemPrompt,
      history,
      message,
    });
    if (neonText) {
      return {
        reply: neonText,
        provider: "neon-gateway",
        recommendations,
        links: contextualLinks,
      };
    }
  }

  // 4. OpenAI / OpenRouter compatible
  if (process.env.OPENAI_API_KEY?.trim()) {
    const openaiText = await callOpenAICompatible({
      baseUrl:
        process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1",
      apiKey: process.env.OPENAI_API_KEY.trim(),
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      systemPrompt,
      history,
      message,
    });
    if (openaiText) {
      return {
        reply: openaiText,
        provider: "openai",
        recommendations,
        links: contextualLinks,
      };
    }
  }

  // 5. Fallback Pintar Berbasis Database Neon Live (zero downtime & anti-halusinasi)
  const local = buildSmartLocalReply({
    message,
    brandName: settings.brandName,
    ownerName: settings.ownerName,
    address: settings.address,
    whatsappDisplay: settings.whatsappDisplay,
    mapsUrl: settings.mapsUrl,
    allSheep,
    matchedSheep,
    activeServices,
  });

  return {
    reply: local.reply,
    provider: "smart-local",
    recommendations,
    links: local.links,
  };
}
