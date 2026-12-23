"use client";

import { forwardRef, useMemo } from "react";
import { RiCloseLine } from "@remixicon/react";
import type { TravelPackage } from "@/brands/types";
import { budgetOptions, filterPackages, typesIn } from "@/lib/filters";
import { packageTypeLabel, shortDate } from "@/lib/format";
import { PackageCard } from "./package-card";
import { searchDetails, useSite } from "./site-context";

export const PackagesSection = forwardRef<
  HTMLHeadingElement,
  { onOpen: (pkg: TravelPackage, photo: HTMLElement, link: HTMLElement) => void; onCustomTrip: () => void }
>(function PackagesSection({ onOpen, onCustomTrip }, headingRef) {
  const { brand, search, setSearch, filters, setFilters, openEnquiry } = useSite();
  const leaving = search.range?.start ?? null;
  const results = useMemo(
    () => filterPackages(brand.packages, { place: search.place, month: leaving?.month ?? null, type: filters.type, budget: filters.budget }),
    [brand.packages, search.place, leaving, filters],
  );
  const types = typesIn(brand.packages);

  const active: { key: string; label: string; clear: () => void }[] = [];
  if (search.place) active.push({ key: "place", label: search.place, clear: () => setSearch({ place: null }) });
  if (leaving) active.push({ key: "month", label: `Leaving ${shortDate(leaving)}`, clear: () => setSearch({ range: null, anchor: null }) });
  if (filters.type !== "all") active.push({ key: "type", label: packageTypeLabel[filters.type], clear: () => setFilters({ type: "all" }) });
  if (filters.budget !== "any") {
    active.push({ key: "budget", label: budgetOptions.find((b) => b.value === filters.budget)!.label, clear: () => setFilters({ budget: "any" }) });
  }
  const clearAll = () => {
    setSearch({ place: null, range: null, anchor: null });
    setFilters({ type: "all", budget: "any" });
  };

  return (
    <section id="packages" className="stays" aria-labelledby="packages-heading">
      <div className="stays__head">
        <div>
          <h2 id="packages-heading" ref={headingRef} tabIndex={-1} className="stays__heading font-display">
            Recommended packages
          </h2>
          <p className="stays__note">
            {brand.priceNote ? `${brand.priceNote}. ` : ""}
            {brand.kind === "pitch" ? "Sample packages for illustration. Prices are samples." : "Prices shown are samples."}
          </p>
        </div>
        {active.length ? (
          <button type="button" className="see-all" onClick={clearAll}>
            See all
          </button>
        ) : (
          <button type="button" className="see-all" onClick={onCustomTrip}>
            Custom trip
          </button>
        )}
      </div>

      <div className="stays__filters">
        <div className="filter-group" role="group" aria-label="Trip type">
          {(["all", ...types] as const).map((type) => (
            <button key={type} type="button" className="filter-chip" aria-pressed={filters.type === type} onClick={() => setFilters({ type })}>
              {type === "all" ? "All trips" : packageTypeLabel[type]}
            </button>
          ))}
        </div>
        <div className="filter-group" role="group" aria-label="Budget per person">
          {budgetOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className="filter-chip"
              aria-pressed={filters.budget === option.value}
              onClick={() => setFilters({ budget: option.value })}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {results.length === 0 ? "No packages match" : `${results.length} ${results.length === 1 ? "package" : "packages"} shown`}
      </p>

      {active.length ? (
        <div className="stays__active" aria-label="Active filters">
          {active.map((item) => (
            <button key={item.key} type="button" className="active-chip" onClick={item.clear} aria-label={`Remove filter ${item.label}`}>
              {item.label}
              <RiCloseLine className="size-3.5" aria-hidden />
            </button>
          ))}
          <button type="button" className="stays__clear" onClick={clearAll}>
            Clear all
          </button>
        </div>
      ) : null}

      {results.length ? (
        <div className="stays__grid">
          {results.map((pkg, i) => (
            <PackageCard key={pkg.slug} pkg={pkg} index={i} onOpen={onOpen} />
          ))}
        </div>
      ) : (
        <div className="stays__empty">
          <p className="font-display text-[28px] leading-tight">Nothing matches yet</p>
          <p className="max-w-[46ch] text-[15px] text-(--color-ink-muted)">
            No sample package fits these choices. {brand.name} can plan a custom trip around your dates, destination and budget.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" className="site-pill-button" onClick={() => openEnquiry({ ...searchDetails(search), note: "Looking for a custom trip" })}>
              Ask for a custom trip
            </button>
            <button type="button" className="see-all" onClick={clearAll}>
              Clear filters
            </button>
          </div>
        </div>
      )}
    </section>
  );
});
