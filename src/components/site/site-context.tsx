"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { CalendarDate } from "@internationalized/date";
import type { Brand, PackageType } from "@/brands/types";
import type { ImageEntry } from "@/content/image-types";
import type { Budget } from "@/lib/filters";
import { buildEnquiryMessage, buildWhatsAppAction, type EnquiryDetails, type WhatsAppAction } from "@/lib/whatsapp";

export type DateRange = { start: CalendarDate; end: CalendarDate };

export type SearchState = {
  place: string | null;
  range: DateRange | null;
  /** First click in the calendar, before the return date is picked. */
  anchor: CalendarDate | null;
  adults: number;
  children: number;
  travellersSet: boolean;
};

export type Filters = { type: PackageType | "all"; budget: Budget };

type SiteContextValue = {
  brand: Brand;
  images: Record<string, ImageEntry>;
  basePath: string;
  search: SearchState;
  setSearch: (update: Partial<SearchState>) => void;
  filters: Filters;
  setFilters: (update: Partial<Filters>) => void;
  liked: ReadonlySet<string>;
  toggleLiked: (slug: string) => void;
  enquiry: WhatsAppAction | null;
  openEnquiry: (details?: EnquiryDetails) => void;
  closeEnquiry: () => void;
  popoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
};

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error("useSite must be used inside SiteProvider");
  return value;
}

export function SiteProvider({
  brand,
  images,
  basePath,
  children,
}: {
  brand: Brand;
  images: Record<string, ImageEntry>;
  basePath: string;
  children: ReactNode;
}) {
  const [search, setSearchState] = useState<SearchState>({
    place: null,
    range: null,
    anchor: null,
    adults: 2,
    children: 0,
    travellersSet: false,
  });
  const [filters, setFiltersState] = useState<Filters>({ type: "all", budget: "any" });
  const [liked, setLiked] = useState<ReadonlySet<string>>(new Set());
  const [enquiry, setEnquiry] = useState<WhatsAppAction | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const setSearch = useCallback((update: Partial<SearchState>) => setSearchState((s) => ({ ...s, ...update })), []);
  const setFilters = useCallback((update: Partial<Filters>) => setFiltersState((f) => ({ ...f, ...update })), []);
  const toggleLiked = useCallback((slug: string) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, []);

  const openEnquiry = useCallback(
    (details: EnquiryDetails = {}) => {
      const message = buildEnquiryMessage(brand.name, details);
      const action = buildWhatsAppAction(brand.whatsappMode, brand.contact.whatsapp ?? brand.contact.phone, message);
      if (action.kind === "live") {
        const opened = window.open(action.url, "_blank");
        if (opened) {
          opened.opener = null;
          return;
        }
      }
      setEnquiry(action);
    },
    [brand],
  );
  const closeEnquiry = useCallback(() => setEnquiry(null), []);

  const value = useMemo(
    () => ({
      brand,
      images,
      basePath,
      search,
      setSearch,
      filters,
      setFilters,
      liked,
      toggleLiked,
      enquiry,
      openEnquiry,
      closeEnquiry,
      popoverOpen,
      setPopoverOpen,
    }),
    [brand, images, basePath, search, setSearch, filters, setFilters, liked, toggleLiked, enquiry, openEnquiry, closeEnquiry, popoverOpen],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

/** Enquiry details carried over from the hero search. */
export function searchDetails(search: SearchState): EnquiryDetails {
  return {
    destination: search.place ?? undefined,
    leaving: search.range?.start.toString() ?? search.anchor?.toString(),
    returning: search.range?.end.toString(),
    adults: search.travellersSet ? search.adults : undefined,
    children: search.travellersSet ? search.children : undefined,
  };
}
