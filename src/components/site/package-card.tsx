"use client";

import type { CSSProperties } from "react";
import { RiHeartFill, RiHeartLine, RiMapPinLine } from "@remixicon/react";
import type { TravelPackage } from "@/brands/types";
import { objectPosition } from "@/content/image-types";
import { formatRupees, tripLength } from "@/lib/format";
import { useSite } from "./site-context";

export function PackageCard({
  pkg,
  index,
  onOpen,
}: {
  pkg: TravelPackage;
  index: number;
  onOpen: (pkg: TravelPackage, photo: HTMLElement, link: HTMLElement) => void;
}) {
  const { images, basePath, liked, toggleLiked } = useSite();
  const photo = images[pkg.images[0]];
  const isLiked = liked.has(pkg.slug);
  const href = `${basePath}packages/${pkg.slug}/`;

  return (
    <article className="card reveal" style={{ "--col": index % 4 } as CSSProperties} data-slug={pkg.slug}>
      <a
        href={href}
        className="card__link"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          const img = event.currentTarget.querySelector<HTMLElement>(".card__photo");
          if (img) onOpen(pkg, img, event.currentTarget);
        }}
      >
        <span className="card__photo-wrap">
          <img
            className="card__photo"
            src={photo.small.src}
            width={photo.small.width}
            height={photo.small.height}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: objectPosition(photo) }}
          />
        </span>
        <span className="card__shade" aria-hidden />
        <span className="card__price">
          <span className="card__price-sample">Sample price</span>
          <span>
            {formatRupees(pkg.price)}
            <span className="card__price-unit">/person</span>
          </span>
        </span>
        <span className="card__body">
          <span className="card__title">{pkg.title}</span>
          <span className="card__place">
            <RiMapPinLine className="size-3.5 shrink-0" aria-hidden />
            {pkg.destination}
          </span>
          <span className="card__length">{tripLength(pkg.days, pkg.nights)}</span>
        </span>
      </a>
      <button
        type="button"
        className="card__heart"
        data-liked={isLiked}
        aria-pressed={isLiked}
        aria-label={`Save ${pkg.title}`}
        onClick={() => toggleLiked(pkg.slug)}
      >
        {isLiked ? <RiHeartFill className="size-4" aria-hidden /> : <RiHeartLine className="size-4" aria-hidden />}
      </button>
    </article>
  );
}
