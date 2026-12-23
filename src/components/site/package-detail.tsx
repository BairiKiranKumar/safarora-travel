"use client";

import { forwardRef, useState } from "react";
import type { ComponentType, CSSProperties } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiBusLine,
  RiCarLine,
  RiCheckLine,
  RiCloseLine,
  RiHeartFill,
  RiHeartLine,
  RiHotelBedLine,
  RiPassportLine,
  RiPlaneLine,
  RiRestaurantLine,
  RiShieldCheckLine,
  RiShipLine,
  RiTicketLine,
  RiUserStarLine,
  RiWhatsappLine,
} from "@remixicon/react";
import type { TravelPackage } from "@/brands/types";
import { Modal } from "@/components/base/modal/modal";
import { objectPosition } from "@/content/image-types";
import { formatRupees, monogram, packageTypeLabel, shortDate, tripLength } from "@/lib/format";
import { PackageCard } from "./package-card";
import { useSite } from "./site-context";
import { Footer } from "./sections";
import { Stepper } from "./trip-controls";

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

function includedIcon(text: string): Icon {
  const t = text.toLowerCase();
  if (/flight|fly/.test(t)) return RiPlaneLine;
  if (/night|hotel|villa|stay|houseboat|cabin|resort|camp/.test(t)) return RiHotelBedLine;
  if (/breakfast|meal|dinner|lunch|food/.test(t)) return RiRestaurantLine;
  if (/coach|bus|volvo/.test(t)) return RiBusLine;
  if (/transfer|cab|car|driver|vehicle|transport|suv/.test(t)) return RiCarLine;
  if (/insurance|oxygen/.test(t)) return RiShieldCheckLine;
  if (/visa|permit/.test(t)) return RiPassportLine;
  if (/cruise|boat|ferry|shikara|speedboat|dhow/.test(t)) return RiShipLine;
  if (/guide|leader|manager|coordinator/.test(t)) return RiUserStarLine;
  if (/ticket|pass|tour|safari|excursion|session/.test(t)) return RiTicketLine;
  return RiCheckLine;
}

export const PackageDetail = forwardRef<
  HTMLDivElement,
  {
    pkg: TravelPackage;
    landed: boolean;
    closing: boolean;
    mainRef: React.RefObject<HTMLDivElement | null>;
    onHome: () => void;
    onOpen: (pkg: TravelPackage, photo: HTMLElement, link: HTMLElement) => void;
  }
>(function PackageDetail({ pkg, landed, closing, mainRef, onHome, onOpen }, ref) {
  const { brand, images, basePath, search, setSearch, liked, toggleLiked, openEnquiry } = useSite();
  const [gallery, setGallery] = useState<number | null>(null);
  const main = images[pkg.images[0]];
  const thumbs = pkg.images.slice(1, 4);
  const extra = pkg.images.length - 4;
  const similar = brand.packages.filter((p) => p.slug !== pkg.slug).slice(0, 4);
  const isLiked = liked.has(pkg.slug);
  const leaving = search.range?.start ?? search.anchor;
  const returning = search.range?.end;
  const travellers = search.adults + search.children;

  let block = 0;
  const rise = () => ({ "--b": block++ }) as CSSProperties;

  return (
    <div ref={ref} tabIndex={-1} className="detail" data-closing={closing} role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div className="detail__band" aria-hidden />
      <div className="detail__inner">
        <nav className="detail__crumbs detail-rise" style={rise()} aria-label="Breadcrumb">
          <ol>
            <li>
              <a
                href={basePath}
                onClick={(e) => {
                  e.preventDefault();
                  onHome();
                }}
              >
                Home
              </a>
            </li>
            <li aria-hidden>›</li>
            <li>Packages</li>
            <li aria-hidden>›</li>
            <li>{packageTypeLabel[pkg.type]}</li>
            <li aria-hidden>›</li>
            <li aria-current="page" className="detail__crumb-current">
              {pkg.title}, {pkg.destination}
            </li>
          </ol>
        </nav>

        <div className="detail__columns">
          <div className="detail__left">
            <div className="detail__main" ref={mainRef} data-landed={landed}>
              <button type="button" className="detail__main-button" onClick={() => setGallery(0)} aria-label={`Open photos of ${pkg.title}`}>
                <img src={main.small.src} width={main.small.width} height={main.small.height} alt="" style={{ objectPosition: objectPosition(main) }} />
                <img
                  className="detail__main-hi"
                  src={main.large.src}
                  width={main.large.width}
                  height={main.large.height}
                  alt={main.alt}
                  style={{ objectPosition: objectPosition(main) }}
                />
              </button>
              <button
                type="button"
                className="card__heart detail__heart"
                data-liked={isLiked}
                aria-pressed={isLiked}
                aria-label={`Save ${pkg.title}`}
                onClick={() => toggleLiked(pkg.slug)}
              >
                {isLiked ? <RiHeartFill className="size-4" aria-hidden /> : <RiHeartLine className="size-4" aria-hidden />}
              </button>
            </div>
            {thumbs.length ? (
              <div className="detail__thumbs detail-rise" style={rise()}>
                {thumbs.map((key, i) => {
                  const img = images[key];
                  const showMore = i === 2 && extra > 0;
                  return (
                    <button
                      key={key}
                      type="button"
                      className="detail__thumb"
                      onClick={() => setGallery(i + 1)}
                      aria-label={showMore ? `Show all ${pkg.images.length} photos` : `Open photo ${i + 2}: ${img.alt}`}
                    >
                      <img src={img.small.src} width={img.small.width} height={img.small.height} alt="" loading="lazy" style={{ objectPosition: objectPosition(img) }} />
                      {showMore ? <span className="detail__more">+{extra}</span> : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="detail__right">
            <h1 id="detail-title" className="detail__title font-display detail-rise" style={rise()}>
              {pkg.title}
            </h1>
            <p className="detail__planned detail-rise" style={rise()}>
              <span className="detail__monogram" aria-hidden>
                {monogram(brand.name)}
              </span>
              Planned by {brand.name}
            </p>
            <p className="detail__meta detail-rise" style={rise()}>
              {tripLength(pkg.days, pkg.nights)} · {pkg.destination}
            </p>

            <h2 className="detail__subhead font-display detail-rise" style={rise()}>
              About {pkg.title}
            </h2>
            <p className="detail__about detail-rise" style={rise()}>
              {pkg.summary}
            </p>

            <div className="booking detail-rise" style={rise()}>
              <p className="booking__price">
                <span className="booking__amount">{formatRupees(pkg.price)}</span>
                <span className="booking__unit">/person</span>
                <span className="booking__sample">Sample price</span>
              </p>
              <div className="booking__dates">
                <div>
                  <span className="booking__label">Leaving</span>
                  <span className="booking__value">{leaving ? shortDate(leaving) : "Not chosen"}</span>
                </div>
                <div>
                  <span className="booking__label">Returning</span>
                  <span className="booking__value">{returning ? shortDate(returning) : "Not chosen"}</span>
                </div>
              </div>
              <Stepper
                label="Travellers"
                value={travellers}
                min={1}
                max={30}
                onChange={(value) => setSearch({ adults: Math.max(1, value - search.children), travellersSet: true })}
              />
              <button
                type="button"
                className="booking__enquire"
                onClick={() =>
                  openEnquiry({
                    destination: `${pkg.title} (${tripLength(pkg.days, pkg.nights)})`,
                    leaving: leaving?.toString(),
                    returning: returning?.toString(),
                    adults: search.adults,
                    children: search.children,
                  })
                }
              >
                <RiWhatsappLine className="size-5" aria-hidden /> Enquire on WhatsApp
              </button>
            </div>

            <h2 className="detail__subhead font-display detail-rise" style={rise()}>
              What&apos;s included
            </h2>
            <ul className="detail__included detail-rise" style={rise()}>
              {pkg.included.slice(0, 6).map((item) => {
                const ItemIcon = includedIcon(item);
                return (
                  <li key={item}>
                    <ItemIcon className="size-5 shrink-0" aria-hidden />
                    {item}
                  </li>
                );
              })}
            </ul>
            {pkg.included.length > 6 ? (
              <p className="detail__also detail-rise" style={rise()}>
                Also included: {pkg.included.slice(6).join(", ")}.
              </p>
            ) : null}

            <h2 className="detail__subhead font-display detail-rise" style={rise()}>
              Day by day
            </h2>
            <ol className="detail__itinerary detail-rise" style={rise()}>
              {pkg.itinerary.map((day) => (
                <li key={day.day}>
                  <span className="detail__day">Day {day.day}</span>
                  <div>
                    <p className="detail__day-title">{day.title}</p>
                    <p className="detail__day-text">{day.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <h2 className="detail__subhead font-display detail-rise" style={rise()}>
              Not included
            </h2>
            <ul className="detail__excluded detail-rise" style={rise()}>
              {pkg.notIncluded.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <section className="detail__similar" aria-labelledby="similar-heading">
          <h2 id="similar-heading" className="stays__heading font-display">
            Similar packages
          </h2>
          <div className="stays__grid">
            {similar.map((p, i) => (
              <PackageCard key={p.slug} pkg={p} index={i} onOpen={onOpen} />
            ))}
          </div>
        </section>
      </div>
      <Footer />

      <Modal isOpen={gallery !== null} onOpenChange={(open) => !open && setGallery(null)} size="xl" aria-label={`Photos of ${pkg.title}`} className="gallery">
        {gallery !== null ? (
          <Gallery
            keys={pkg.images}
            index={gallery}
            onIndex={setGallery}
            onClose={() => setGallery(null)}
          />
        ) : (
          <span />
        )}
      </Modal>
    </div>
  );
});

function Gallery({ keys, index, onIndex, onClose }: { keys: string[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const { images } = useSite();
  const img = images[keys[index]];
  const go = (delta: number) => onIndex((index + delta + keys.length) % keys.length);
  return (
    <div
      className="gallery__body"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="gallery__frame">
        <img src={img.large.src} width={img.large.width} height={img.large.height} alt={img.alt} />
      </div>
      <div className="gallery__bar">
        <button type="button" className="stepper__button" aria-label="Previous photo" onClick={() => go(-1)} disabled={keys.length < 2}>
          <RiArrowLeftSLine className="size-5" aria-hidden />
        </button>
        <p className="gallery__count" aria-live="polite">
          {index + 1} of {keys.length}
        </p>
        <button type="button" className="stepper__button" aria-label="Next photo" onClick={() => go(1)} disabled={keys.length < 2}>
          <RiArrowRightSLine className="size-5" aria-hidden />
        </button>
        <button type="button" className="stepper__button ms-auto" aria-label="Close photos" onClick={onClose}>
          <RiCloseLine className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
