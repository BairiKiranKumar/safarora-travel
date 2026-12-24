"use client";

import type { CSSProperties } from "react";
import {
  RiChat3Line,
  RiCompass3Line,
  RiFlightTakeoffLine,
  RiMailLine,
  RiMapPinLine,
  RiPhoneLine,
  RiPlaneLine,
  RiRouteLine,
  RiSparklingLine,
  RiUserSmileLine,
  RiWhatsappLine,
} from "@remixicon/react";
import { objectPosition } from "@/content/image-types";
import { PillButton } from "./buttons";
import { FooterArt } from "./footer-art";
import { useSite } from "./site-context";

const SERVICE_ICONS = [RiChat3Line, RiPlaneLine, RiUserSmileLine];

export function WhySection() {
  const { brand, images } = useSite();
  const photo = images[brand.packages[2].images[1] ?? brand.packages[2].images[0]];
  return (
    <section className="why" aria-labelledby="why-heading">
      <div className="why__intro reveal">
        <p className="eyebrow">Why book with us</p>
        <h2 id="why-heading" className="why__heading font-display">
          A trip planned by people, around the way you like to travel.
        </h2>
        <figure className="why__photo">
          <img src={photo.small.src} width={photo.small.width} height={photo.small.height} alt={photo.alt} loading="lazy" style={{ objectPosition: objectPosition(photo) }} />
        </figure>
      </div>
      <div className="why__list">
        {brand.proof.length ? (
          <dl className="why__proof reveal">
            {brand.proof.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>
                  {item.value}{" "}
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                    Source, checked {item.checkedOn}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        {brand.services.map((service, i) => {
          const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length];
          return (
            <article key={service.title} className="why__item reveal" style={{ "--col": i } as CSSProperties}>
              <Icon className="why__icon" aria-hidden />
              <div>
                <h3 className="why__item-title">{service.title}</h3>
                <p className="why__item-text">{service.text}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

const STEPS = [
  { icon: RiWhatsappLine, title: "Enquire on WhatsApp", text: "Tell us where, when and who is travelling. A short message is enough." },
  { icon: RiRouteLine, title: "Get an itinerary", text: "You receive a day-by-day plan with hotels and a clear price. Change anything you like." },
  { icon: RiFlightTakeoffLine, title: "Confirm and travel", text: "Confirm when it feels right. Tickets, stays and transfers arrive in the same chat." },
];

export function HowSection() {
  const { openEnquiry } = useSite();
  return (
    <section id="how-it-works" className="how" aria-labelledby="how-heading">
      <div className="how__panel reveal">
        <div className="how__head">
          <p className="eyebrow">How it works</p>
          <h2 id="how-heading" className="how__heading font-display">
            Three messages from idea to boarding pass
          </h2>
        </div>
        <ol className="how__steps">
          {STEPS.map((step, i) => (
            <li key={step.title} className="how__step reveal" style={{ "--col": i } as CSSProperties}>
              <span className="how__num font-display" aria-hidden>
                0{i + 1}
              </span>
              <step.icon className="how__icon" aria-hidden />
              <h3 className="how__step-title">{step.title}</h3>
              <p className="how__step-text">{step.text}</p>
            </li>
          ))}
        </ol>
        <PillButton icon={RiWhatsappLine} className="how__cta" onClick={() => openEnquiry()}>
          Start on WhatsApp
        </PillButton>
      </div>
    </section>
  );
}

export function ReviewsSection() {
  const { brand } = useSite();
  if (brand.kind !== "demo" || brand.reviews.length === 0) return null;
  return (
    <section className="reviews" aria-labelledby="reviews-heading">
      <div className="reviews__head reveal">
        <p className="eyebrow">Reviews</p>
        <h2 id="reviews-heading" className="reviews__heading font-display">
          What a good trip sounds like
        </h2>
        <p className="reviews__note">These are sample reviews written for this concept, not real customers.</p>
      </div>
      <div className="reviews__list">
        {brand.reviews.map((review, i) => (
          <figure key={i} className="review reveal" style={{ "--col": i } as CSSProperties}>
            <span className="review__label">Sample review</span>
            <blockquote className="review__quote font-display">“{review.text}”</blockquote>
            <figcaption className="review__by">
              {review.name} · <span className="text-(--color-ink-muted)">{review.trip}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  const { brand } = useSite();
  const { contact } = brand;
  const isDemo = brand.kind === "demo";
  const tagline = isDemo ? "Curated cultural journeys & tourism planned from Hyderabad" : brand.tagline;
  const disclaimer = isDemo
    ? `${brand.name} — Celebrating the Art of Travel & Tourism. Exploring heritage, cultures, and landscapes from Hyderabad to the world.`
    : `Concept prepared by Kiran for ${brand.name}. Not the official website.`;
  return (
    <footer id="contact" className="footer" aria-labelledby="footer-heading">
      <div className="footer__visual w-full">
        <FooterArt />
      </div>
      <div className="footer__body">
        <div className="footer__top">
          <div className="footer__identity">
            <div className="footer__brand-row">
              <p id="footer-heading" className="footer__brand">
                {brand.name}
              </p>
              {isDemo ? <span className="footer__brand-sub">The Art of Travel</span> : null}
            </div>
            <p className="footer__tagline">{tagline}</p>
          </div>
          <dl className={isDemo ? "footer__contact footer__contact--demo" : "footer__contact"}>
            {isDemo ? (
              <>
                <div>
                  <dt>
                    <RiMapPinLine className="size-3.5 shrink-0" aria-hidden /> Office
                  </dt>
                  <dd>Hyderabad, Telangana, India</dd>
                </div>
                <div>
                  <dt>
                    <RiCompass3Line className="size-3.5 shrink-0" aria-hidden /> Tourism &amp; Enquiries
                  </dt>
                  <dd>
                    <a href="mailto:explore@safarora.com" className="footer__email footer__link">
                      explore@safarora.com
                    </a>{" "}
                    · Art, Heritage &amp; Bespoke Expeditions
                  </dd>
                </div>
                <div>
                  <dt>
                    <RiSparklingLine className="size-3.5 shrink-0" aria-hidden /> Travel Artistry
                  </dt>
                  <dd>Discovering the world through culture, history &amp; wonder</dd>
                </div>
              </>
            ) : (
              <>
                {contact.address ? (
                  <div>
                    <dt>
                      <RiMapPinLine className="size-4 shrink-0" aria-hidden /> Office
                    </dt>
                    <dd>{contact.address}</dd>
                  </div>
                ) : null}
                {contact.phone ? (
                  <div>
                    <dt>
                      <RiPhoneLine className="size-4 shrink-0" aria-hidden /> Phone
                    </dt>
                    <dd>{formatPhone(contact.phone)}</dd>
                  </div>
                ) : null}
                {contact.whatsapp ? (
                  <div>
                    <dt>
                      <RiWhatsappLine className="size-4 shrink-0" aria-hidden /> WhatsApp
                    </dt>
                    <dd>{formatPhone(contact.whatsapp)}</dd>
                  </div>
                ) : null}
                {contact.email ? (
                  <div>
                    <dt>
                      <RiMailLine className="size-4 shrink-0" aria-hidden /> Email
                    </dt>
                    <dd className="footer__email">{contact.email}</dd>
                  </div>
                ) : null}
                {!contact.phone && !contact.whatsapp && !contact.email ? (
                  <div>
                    <dt>
                      <RiCompass3Line className="size-4 shrink-0" aria-hidden /> Enquiries
                    </dt>
                    <dd>Through the WhatsApp buttons on this page</dd>
                  </div>
                ) : null}
              </>
            )}
          </dl>
        </div>
        <p className="footer__disclaimer">{disclaimer}</p>
      </div>
    </footer>
  );
}

function formatPhone(e164: string) {
  const digits = e164.replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length === 12) return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  return e164;
}
