"use client";

import { useEffect, useRef, useState } from "react";
import { RiCalendarLine, RiWhatsappLine } from "@remixicon/react";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { objectPosition } from "@/content/image-types";
import { shortDate } from "@/lib/format";
import { PillButton } from "./buttons";
import { useSite } from "./site-context";
import { Stepper, TripCalendar } from "./trip-controls";

type Errors = { name?: string; destination?: string };

export function EnquiryForm({ prefillRef }: { prefillRef: React.RefObject<((destination: string) => void) | null> }) {
  const { brand, images, search, setSearch, openEnquiry } = useSite();
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [calendarOpen, setCalendarOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const destinationRef = useRef<HTMLInputElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const datesButtonRef = useRef<HTMLButtonElement>(null);
  const photo = images[brand.heroSlides[1].image];

  useEffect(() => {
    prefillRef.current = (value: string) => {
      setDestination(value);
      setErrors((e) => ({ ...e, destination: undefined }));
    };
    return () => {
      prefillRef.current = null;
    };
  }, [prefillRef]);

  useEffect(() => {
    if (!calendarOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!calendarRef.current?.contains(e.target as Node) && !datesButtonRef.current?.contains(e.target as Node)) setCalendarOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCalendarOpen(false);
        datesButtonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [calendarOpen]);

  const leaving = search.range?.start ?? search.anchor;
  const returning = search.range?.end;
  const datesLabel = leaving ? `${shortDate(leaving)}${returning ? ` – ${shortDate(returning)}` : ""}` : "Choose dates";

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Please tell us your name.";
    if (!destination.trim()) next.destination = "Where would you like to go?";
    setErrors(next);
    if (next.name) return nameRef.current?.focus();
    if (next.destination) return destinationRef.current?.focus();
    openEnquiry({
      name,
      destination,
      leaving: leaving?.toString(),
      returning: returning?.toString(),
      adults: search.adults,
      children: search.children,
      note,
    });
  };

  return (
    <section id="enquire" className="enquire" aria-labelledby="enquire-heading">
      <div className="enquire__visual reveal">
        <img src={photo.small.src} width={photo.small.width} height={photo.small.height} alt={photo.alt} loading="lazy" style={{ objectPosition: objectPosition(photo) }} />
        <div className="enquire__visual-text">
          <p className="eyebrow eyebrow--light">Plan a trip</p>
          <p className="font-display text-site-heading-2 text-white">Tell us where. We will plan the rest.</p>
        </div>
      </div>

      <form className="enquire__form reveal" onSubmit={submit} noValidate aria-labelledby="enquire-heading">
        <h2 id="enquire-heading" className="font-display text-site-heading-3">
          Send an enquiry
        </h2>
        <p className="text-site-body text-(--color-ink-muted)">
          Your message opens as a WhatsApp preview for {brand.name}. Nothing you type is stored.
        </p>

        <Input
          ref={nameRef}
          label="Your name"
          isRequired
          value={name}
          onChange={(v) => {
            setName(v);
            if (errors.name) setErrors((e) => ({ ...e, name: undefined }));
          }}
          isInvalid={!!errors.name}
          errorMessage={errors.name}
          validationBehavior="aria"
          autoComplete="name"
          inputClassName="-my-3 py-3"
        />
        <Input
          ref={destinationRef}
          label="Destination"
          isRequired
          value={destination}
          onChange={(v) => {
            setDestination(v);
            if (errors.destination) setErrors((e) => ({ ...e, destination: undefined }));
          }}
          isInvalid={!!errors.destination}
          errorMessage={errors.destination}
          validationBehavior="aria"
          inputClassName="-my-3 py-3"
          hint={`For example ${brand.packages[0].place} or ${brand.packages[1].place}`}
        />

        <div className="enquire__row">
          <div className="enquire__dates">
            <span className="enquire__label" id="enquire-dates-label">
              Dates
            </span>
            <button
              ref={datesButtonRef}
              type="button"
              className="enquire__date-button"
              aria-labelledby="enquire-dates-label enquire-dates-value"
              aria-expanded={calendarOpen}
              onClick={() => setCalendarOpen((o) => !o)}
            >
              <RiCalendarLine className="size-4" aria-hidden />
              <span id="enquire-dates-value">{datesLabel}</span>
            </button>
            {calendarOpen ? (
              <div ref={calendarRef} className="enquire__calendar" role="dialog" aria-label="Choose travel dates">
                <TripCalendar autoFocus onComplete={() => setCalendarOpen(false)} />
              </div>
            ) : null}
          </div>
          <div className="enquire__travellers">
            <Stepper label="Adults" value={search.adults} min={1} max={20} onChange={(adults) => setSearch({ adults, travellersSet: true })} />
            <Stepper label="Children" value={search.children} min={0} max={10} onChange={(children) => setSearch({ children, travellersSet: true })} />
          </div>
        </div>

        <Textarea label="Note (optional)" value={note} onChange={setNote} placeholder="Food preferences, a birthday, anything we should know" />

        <PillButton type="submit" icon={RiWhatsappLine} className="enquire__submit">
          Preview WhatsApp message
        </PillButton>
      </form>
    </section>
  );
}
