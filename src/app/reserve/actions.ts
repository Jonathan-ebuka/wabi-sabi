"use server";

import { restaurant } from "@/lib/restaurant";
import {
  type FieldErrors,
  type ReservationInput,
  formatDateLong,
  formatTime,
  reservationSummary,
  validateReservation,
} from "@/lib/reservations";

export type SubmitResult =
  | { ok: true; emailSent: boolean }
  | { ok: false; errors: FieldErrors; message?: string };

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function normalise(raw: Record<string, unknown>): ReservationInput {
  const str = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string) : "");
  return {
    reference: str("reference"),
    partySize: Number(raw.partySize),
    date: str("date"),
    time: str("time"),
    name: str("name").trim(),
    phone: str("phone").trim(),
    email: str("email").trim(),
    occasion: str("occasion"),
    notes: str("notes").trim(),
  };
}

/** Emails the reservation request to the restaurant via Resend (https://resend.com). */
async function sendEmail(r: ReservationInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.RESERVATION_EMAIL_TO;
  if (!apiKey || !to) {
    console.warn("[reservations] RESEND_API_KEY or RESERVATION_EMAIL_TO not set; email not sent.");
    return false;
  }
  const from = process.env.RESERVATION_EMAIL_FROM || `${restaurant.name} Reservations <onboarding@resend.dev>`;
  const summary = reservationSummary(r);
  const subject = `New reservation request · ${r.partySize} guests · ${formatDateLong(r.date)}, ${formatTime(r.time)} · ${r.reference}`;

  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#120809">
<h2 style="margin:0 0 12px">New reservation request</h2>
<pre style="font-family:inherit;white-space:pre-wrap;margin:0 0 16px">${escapeHtml(summary)}</pre>
<p style="margin:0">Confirm with the guest by phone or WhatsApp: <a href="tel:${escapeHtml(r.phone)}">${escapeHtml(r.phone)}</a></p>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()).filter(Boolean),
        subject,
        text: `New reservation request\n\n${summary}`,
        html,
        ...(r.email ? { reply_to: r.email } : {}),
      }),
    });
    if (!res.ok) {
      console.error("[reservations] Resend error", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[reservations] Failed to reach Resend", err);
    return false;
  }
}

export async function submitReservation(raw: Record<string, unknown>): Promise<SubmitResult> {
  // Honeypot: real guests never fill this hidden field.
  if (typeof raw.company === "string" && raw.company !== "") {
    return { ok: true, emailSent: false };
  }

  const reservation = normalise(raw);
  const errors = validateReservation(reservation);
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: "Please check your booking details." };
  }

  const emailSent = await sendEmail(reservation);
  return { ok: true, emailSent };
}
