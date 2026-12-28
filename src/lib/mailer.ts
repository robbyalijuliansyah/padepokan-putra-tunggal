import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || user;

  if (!host || !user || !pass || !from) {
    return {
      sent: false,
      reason:
        "SMTP belum dikonfigurasi di .env.local (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM).",
    };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"Padepokan Putra Tunggal" <${from}>`,
    to: params.to,
    subject: "Reset Kata Sandi Panel Admin — Padepokan Putra Tunggal",
    text: [
      `Halo ${params.name},`,
      "",
      "Kami menerima permintaan reset kata sandi untuk Panel Admin Padepokan Putra Tunggal.",
      "Klik tautan berikut (berlaku 30 menit, hanya bisa dipakai 1 kali):",
      params.resetUrl,
      "",
      "Jika Anda tidak merasa meminta reset kata sandi, abaikan email ini.",
    ].join("\n"),
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #F4EFE6; border-radius: 16px; color: #1F2924;">
        <div style="background: #FFFFFF; padding: 28px; border-radius: 12px; border: 1px solid #DDD6C9;">
          <h2 style="margin: 0 0 12px; color: #1E4631;">Reset Kata Sandi Admin</h2>
          <p style="font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
            Halo <strong>${params.name.replace(/[<>&"]/g, "")}</strong>, kami menerima permintaan untuk mengatur ulang kata sandi Panel Admin <strong>Padepokan Putra Tunggal</strong>.
          </p>
          <p style="margin: 0 0 20px;">
            <a href="${params.resetUrl}" style="display: inline-block; background: #1E4631; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-weight: 600; font-size: 14px;">
              Atur Ulang Kata Sandi
            </a>
          </p>
          <p style="font-size: 12px; color: #5A665F; line-height: 1.5; margin: 0;">
            Tautan ini berlaku selama <strong>30 menit</strong> dan hanya dapat digunakan satu kali. Jika Anda tidak meminta reset ini, abaikan email ini.
          </p>
        </div>
      </div>
    `,
  });

  return { sent: true };
}
