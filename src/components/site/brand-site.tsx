"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { RiWhatsappLine } from "@remixicon/react";
import type { Brand, TravelPackage } from "@/brands/types";
import type { ImageEntry } from "@/content/image-types";
import { objectPosition } from "@/content/image-types";
import { easeInOutCubic, useReducedMotion } from "@/lib/hooks";
import { Cursor } from "./cursor";
import { EnquiryDialog } from "./enquiry-dialog";
import { EnquiryForm } from "./enquiry-form";
import { Hero } from "./hero";
import { Nav } from "./nav";
import { PackageDetail } from "./package-detail";
import { PackagesSection } from "./packages-section";
import { SearchBar } from "./search-bar";
import { Footer, HowSection, ReviewsSection, WhySection } from "./sections";
import { SiteProvider, searchDetails, useSite } from "./site-context";

const FLIGHT_MS = 900;
const FADE_MS = 550;

type DetailState = { slug: string; landed: boolean; closing: boolean };
type Flight = { src: string; position: string; from: DOMRect };

function slugFromPath(basePath: string, pathname: string) {
  const prefix = `${basePath}packages/`;
  if (!pathname.startsWith(prefix)) return null;
  return pathname.slice(prefix.length).replace(/\/$/, "") || null;
}

export function BrandSite(props: { brand: Brand; images: Record<string, ImageEntry>; cloud: ImageEntry; basePath: string; initialSlug?: string }) {
  return (
    <SiteProvider brand={props.brand} images={props.images} basePath={props.basePath}>
      <Site {...props} />
    </SiteProvider>
  );
}

function Site({ brand, images, cloud, basePath, initialSlug }: { brand: Brand; images: Record<string, ImageEntry>; cloud: ImageEntry; basePath: string; initialSlug?: string }) {
  const { search, popoverOpen, openEnquiry, enquiry } = useSite();
  const reduced = useReducedMotion();
  const [detail, setDetail] = useState<DetailState | null>(initialSlug ? { slug: initialSlug, landed: true, closing: false } : null);
  const [heroReady, setHeroReady] = useState(!initialSlug);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [barVisible, setBarVisible] = useState(false);
  const flightRef = useRef<HTMLImageElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const prefillRef = useRef<((destination: string) => void) | null>(null);
  const pushed = useRef(false);

  const pkgBySlug = useCallback((slug: string) => brand.packages.find((p) => p.slug === slug), [brand.packages]);
  const detailPkg = detail ? pkgBySlug(detail.slug) : undefined;
  const detailOpen = !!detail && !!detailPkg;

  /* Lock the page behind the detail so its scroll position survives. */
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (detailOpen) {
      const gap = window.innerWidth - root.clientWidth;
      root.style.overflow = "hidden";
      root.style.paddingRight = gap ? `${gap}px` : "";
    } else {
      root.style.overflow = "";
      root.style.paddingRight = "";
    }
  }, [detailOpen]);

  const closeDetail = useCallback(
    (restoreFocus: boolean) => {
      setDetail((d) => (d ? { ...d, closing: true } : d));
      window.setTimeout(
        () => {
          if (!restoreFocus) returnFocus.current = null;
          setDetail(null);
          setHeroReady(true);
        },
        reduced ? 0 : FADE_MS,
      );
    },
    [reduced],
  );

  const openPackage = useCallback(
    (pkg: TravelPackage, photo: HTMLElement, link: HTMLElement) => {
      if (!detailOpen) returnFocus.current = link;
      const url = `${basePath}packages/${pkg.slug}/`;
      if (detailOpen) window.history.replaceState({ ...window.history.state, safaroraDetail: true }, "", url);
      else window.history.pushState({ ...window.history.state, safaroraDetail: true }, "", url);
      pushed.current = true;
      detailRef.current?.scrollTo({ top: 0 });
      if (reduced) {
        setDetail({ slug: pkg.slug, landed: true, closing: false });
        return;
      }
      const img = photo as HTMLImageElement;
      setFlight({ src: img.currentSrc || img.src, position: img.style.objectPosition, from: photo.getBoundingClientRect() });
      setDetail({ slug: pkg.slug, landed: false, closing: false });
    },
    [basePath, detailOpen, reduced],
  );

  /* The flight: a copy of the card photo travels to the main image's box. */
  useLayoutEffect(() => {
    if (!flight || !detail || detail.landed) return;
    const el = flightRef.current;
    const target = mainRef.current;
    if (!el || !target) return;
    const to = target.getBoundingClientRect();
    const from = flight.from;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / FLIGHT_MS);
      const p = easeInOutCubic(t);
      el.style.left = `${from.left + (to.left - from.left) * p}px`;
      el.style.top = `${from.top + (to.top - from.top) * p}px`;
      el.style.width = `${from.width + (to.width - from.width) * p}px`;
      el.style.height = `${from.height + (to.height - from.height) * p}px`;
      el.style.borderRadius = `${12 - 2 * p}px`;
      if (t < 1) frame = requestAnimationFrame(step);
      else {
        setDetail((d) => (d ? { ...d, landed: true } : d));
        setFlight(null);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [flight, detail]);

  /* Runs after <main> loses inert, which would otherwise block focus. */
  useEffect(() => {
    if (detailOpen || !returnFocus.current) return;
    if (returnFocus.current.isConnected) returnFocus.current.focus({ preventScroll: true });
    returnFocus.current = null;
  }, [detailOpen]);

  useEffect(() => {
    if (detail && !detail.closing) detailRef.current?.focus({ preventScroll: true });
  }, [detail?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Back and forward buttons. */
  useEffect(() => {
    const onPop = () => {
      const slug = slugFromPath(basePath, window.location.pathname);
      if (slug && pkgBySlug(slug)) {
        setFlight(null);
        setDetail({ slug, landed: true, closing: false });
        detailRef.current?.scrollTo({ top: 0 });
      } else {
        pushed.current = false;
        closeDetail(true);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [basePath, pkgBySlug, closeDetail]);

  const goHome = useCallback(() => {
    if (!detailOpen) {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    if (pushed.current && window.history.state?.safaroraDetail) {
      window.history.back();
      return;
    }
    window.history.pushState({ ...window.history.state, safaroraDetail: false }, "", basePath);
    window.scrollTo({ top: 0 });
    closeDetail(false);
  }, [basePath, closeDetail, detailOpen, reduced]);

  const goSection = useCallback(
    (id: string) => {
      const scroll = () => {
        const el = document.getElementById(id);
        if (!el) return;
        el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        const focusTarget = el.querySelector<HTMLElement>("h2, [tabindex='-1']") ?? el;
        if (!focusTarget.hasAttribute("tabindex")) focusTarget.setAttribute("tabindex", "-1");
        focusTarget.focus({ preventScroll: true });
      };
      if (detailOpen) {
        goHome();
        window.setTimeout(scroll, FADE_MS + 50);
      } else scroll();
    },
    [detailOpen, goHome, reduced],
  );

  const showResults = useCallback(() => {
    resultsRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    resultsRef.current?.focus({ preventScroll: true });
  }, [reduced]);

  const customTrip = useCallback(() => {
    if (search.place) prefillRef.current?.(search.place);
    goSection("enquire");
  }, [goSection, search.place]);

  /* Reveal on scroll. */
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not([data-revealed])"));
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((el) => (el.dataset.revealed = "true"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.revealed = "true";
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });

  /* Mobile WhatsApp bar: only once the hero search is gone, never over the form or footer. */
  useEffect(() => {
    const watched = ["hero-search", "enquire", "contact"].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const visible = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target, e.isIntersecting));
      const heroGone = window.scrollY > window.innerHeight * 0.6;
      setBarVisible(heroGone && !Array.from(visible.values()).some(Boolean));
    });
    watched.forEach((el) => io.observe(el));
    const onScroll = () => {
      const heroGone = window.scrollY > window.innerHeight * 0.6;
      setBarVisible(heroGone && !Array.from(visible.values()).some(Boolean));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <a href="#packages" className="skip-link">
        Skip to packages
      </a>
      <Cursor />
      <Nav forceSolid={detailOpen} onHome={goHome} onSection={goSection} />
      <main inert={detailOpen || undefined} aria-hidden={detailOpen || undefined}>
        <Hero
          heading={`${brand.name}: ${brand.tagline}`}
          slides={brand.heroSlides}
          images={images}
          cloud={cloud}
          deferImages={!heroReady}
          paused={popoverOpen || detailOpen || enquiry !== null}
          search={
            <div id="hero-search">
              <SearchBar onSubmit={showResults} />
            </div>
          }
        />
        <PackagesSection ref={resultsRef} onOpen={openPackage} onCustomTrip={customTrip} />
        <WhySection />
        <HowSection />
        <ReviewsSection />
        <EnquiryForm prefillRef={prefillRef} />
        <Footer />
      </main>

      <div className="wa-bar" data-visible={barVisible && !detailOpen} aria-hidden={!(barVisible && !detailOpen)}>
        <button type="button" className="site-pill-button w-full justify-center" tabIndex={barVisible && !detailOpen ? 0 : -1} onClick={() => openEnquiry(searchDetails(search))}>
          <RiWhatsappLine className="size-5" aria-hidden /> Enquire on WhatsApp
        </button>
      </div>

      {detail && detailPkg ? (
        <PackageDetail
          ref={detailRef}
          key={detail.slug}
          pkg={detailPkg}
          landed={detail.landed}
          closing={detail.closing}
          mainRef={mainRef}
          onHome={goHome}
          onOpen={openPackage}
        />
      ) : null}

      {flight ? (
        <img
          ref={flightRef}
          className="flight"
          src={flight.src}
          alt=""
          aria-hidden
          style={{
            left: flight.from.left,
            top: flight.from.top,
            width: flight.from.width,
            height: flight.from.height,
            objectPosition: flight.position || objectPosition(images[detailPkg?.images[0] ?? ""] ?? cloud),
          }}
        />
      ) : null}

      <EnquiryDialog />
    </>
  );
}
