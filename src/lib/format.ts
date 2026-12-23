import type { CalendarDate } from "@internationalized/date";
import type { PackageType } from "@/brands/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatRupees(value: number) {
  return `₹${new Intl.NumberFormat("en-IN").format(value)}`;
}

export function tripLength(days: number, nights: number) {
  return `${days} ${days === 1 ? "day" : "days"}, ${nights} ${nights === 1 ? "night" : "nights"}`;
}

export function shortDate(date: CalendarDate) {
  return `${MONTHS[date.month - 1]} ${date.day}`;
}

export function toIso(date: CalendarDate) {
  return date.toString();
}

export const packageTypeLabel: Record<PackageType, string> = {
  domestic: "India",
  international: "International",
  honeymoon: "Honeymoon",
  group: "Group tour",
  corporate: "Corporate",
  pilgrimage: "Pilgrimage",
  cruise: "Cruise",
};

export function monogram(name: string) {
  const words = name.replace(/&/g, " ").split(/\s+/).filter(Boolean);
  return (words[0]?.[0] ?? "").toUpperCase() + (words[1]?.[0] ?? "").toUpperCase();
}
