// ─── Google Sheets lead capture ──────────────────────────────────────────────
// Form mengirim lead langsung ke Google Sheet lewat Google Apps Script Web App.
// Tidak ada database. Set VITE_SHEETS_ENDPOINT ke URL /exec hasil deploy Apps Script.
// Script-nya ada di file `google-apps-script.gs` di root project ini.

const SHEETS_ENDPOINT = import.meta.env.VITE_SHEETS_ENDPOINT as string | undefined;

export type LeadPayload = {
  nama: string;
  whatsapp: string;
  email: string;
  experience: string;
  webinarDate: string;
  source?: string;
};

export async function submitLead(data: LeadPayload): Promise<void> {
  if (!SHEETS_ENDPOINT) {
    throw new Error(
      "VITE_SHEETS_ENDPOINT belum diset — isi dengan URL Web App Google Apps Script.",
    );
  }

  const payload = {
    ...data,
    source: data.source || "orderflow-masterclass",
    page: typeof window !== "undefined" ? window.location.href : "",
    timestamp: new Date().toISOString(),
  };

  // Apps Script Web App tidak mengirim header CORS, jadi request dikirim dengan
  // mode "no-cors": baris tetap masuk ke sheet, tapi response bersifat opaque
  // (tidak bisa dibaca). Kegagalan jaringan akan melempar error & ditangkap pemanggil.
  // Content-Type text/plain dipakai agar tidak memicu CORS preflight.
  await fetch(SHEETS_ENDPOINT, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
}
