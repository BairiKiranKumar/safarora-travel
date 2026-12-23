export type WhatsAppMode = "preview" | "live";

export type EnquiryDetails = {
  name?: string;
  destination?: string;
  /** ISO dates, yyyy-mm-dd. */
  leaving?: string;
  returning?: string;
  adults?: number;
  children?: number;
  note?: string;
};

export type WhatsAppAction =
  | { kind: "preview"; message: string }
  | { kind: "live"; message: string; url: string };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatIsoDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

export function describeTravellers(adults = 0, children = 0) {
  const parts: string[] = [];
  if (adults > 0) parts.push(`${adults} ${adults === 1 ? "adult" : "adults"}`);
  if (children > 0) parts.push(`${children} ${children === 1 ? "child" : "children"}`);
  return parts.join(", ");
}

function clean(value?: string) {
  return value?.replace(/\s+/g, " ").trim() ?? "";
}

/** The exact text the agency would receive. Empty fields are left out. */
export function buildEnquiryMessage(brandName: string, details: EnquiryDetails = {}) {
  const lines = [`Hi ${brandName}, I'd like to plan a trip.`];
  const name = clean(details.name);
  const destination = clean(details.destination);
  const note = clean(details.note);
  if (name) lines.push(`Name: ${name}`);
  if (destination) lines.push(`Destination: ${destination}`);
  if (details.leaving && details.returning) {
    lines.push(`When: ${formatIsoDate(details.leaving)} to ${formatIsoDate(details.returning)}`);
  } else if (details.leaving) {
    lines.push(`When: from ${formatIsoDate(details.leaving)}`);
  }
  const travellers = describeTravellers(details.adults, details.children);
  if (travellers) lines.push(`Travellers: ${travellers}`);
  if (note) lines.push(`Note: ${note}`);
  return lines.join("\n");
}

export function whatsappDigits(number: string) {
  return number.replace(/\D/g, "");
}

/**
 * The only place a WhatsApp action is built. Preview mode never produces a
 * link; live mode needs a number and returns a wa.me URL the visitor still
 * has to send from.
 */
export function buildWhatsAppAction(mode: WhatsAppMode, number: string | undefined, message: string): WhatsAppAction {
  if (mode === "live" && number && whatsappDigits(number).length >= 8) {
    return { kind: "live", message, url: `https://wa.me/${whatsappDigits(number)}?text=${encodeURIComponent(message)}` };
  }
  return { kind: "preview", message };
}
