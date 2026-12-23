import type { PackageType, TravelPackage } from "@/brands/types";

export type Budget = "any" | "under-30" | "30-60" | "over-60";

export const budgetOptions: { value: Budget; label: string }[] = [
  { value: "any", label: "Any budget" },
  { value: "under-30", label: "Under ₹30k" },
  { value: "30-60", label: "₹30k–60k" },
  { value: "over-60", label: "Over ₹60k" },
];

export type PackageQuery = {
  place?: string | null;
  /** Month the trip starts, 1 to 12. */
  month?: number | null;
  type?: PackageType | "all";
  budget?: Budget;
};

function inBudget(price: number, budget: Budget) {
  switch (budget) {
    case "under-30":
      return price < 30000;
    case "30-60":
      return price >= 30000 && price <= 60000;
    case "over-60":
      return price > 60000;
    default:
      return true;
  }
}

export function filterPackages(packages: TravelPackage[], query: PackageQuery) {
  return packages.filter(
    (p) =>
      (!query.place || p.place === query.place) &&
      (!query.month || p.months.includes(query.month)) &&
      (!query.type || query.type === "all" || p.type === query.type) &&
      inBudget(p.price, query.budget ?? "any"),
  );
}

export function typesIn(packages: TravelPackage[]) {
  return Array.from(new Set(packages.map((p) => p.type)));
}
