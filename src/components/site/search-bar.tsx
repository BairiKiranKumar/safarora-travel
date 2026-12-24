"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { RiCalendarLine, RiCheckLine, RiGroupLine, RiMapPinLine, RiSendPlaneFill } from "@remixicon/react";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { shortDate } from "@/lib/format";
import { cx } from "@/utils/cx";
import { TextButton } from "./buttons";
import { useSite } from "./site-context";
import { TravellerSteppers, TripCalendar } from "./trip-controls";

type Panel = "destination" | "dates" | "travellers" | null;
type FieldId = "destination" | "leaving" | "returning" | "travellers";

function Field({
  id,
  icon: Icon,
  label,
  sub,
  raised,
  expanded,
  controls,
  onOpen,
  wide,
}: {
  id: FieldId;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  label: string;
  sub: string;
  raised: boolean;
  expanded: boolean;
  controls: string;
  onOpen: () => void;
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      className="search__field"
      data-field={id}
      data-raised={raised}
      data-wide={wide}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls={expanded ? controls : undefined}
      onClick={onOpen}
    >
      <Icon className="search__icon" aria-hidden />
      <span className="search__text">
        <span className="search__label">{label}</span>
        <span className="search__sub">{sub}</span>
      </span>
    </button>
  );
}

function Popover({ id, label, className, children }: { id: string; label: string; className: string; children: ReactNode }) {
  return (
    <div id={id} role="dialog" aria-label={label} className={cx("search__popover", className)}>
      {children}
    </div>
  );
}

export function SearchBar({ onSubmit }: { onSubmit: () => void }) {
  const { brand, search, setSearch, setPopoverOpen } = useSite();
  const [panel, setPanel] = useState<Panel>(null);
  const [touched, setTouched] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const popId = useId();
  const placesFade = useScrollFade();

  const places = useMemo(() => Array.from(new Set(brand.packages.map((p) => p.place))), [brand.packages]);

  useEffect(() => setPopoverOpen(panel !== null), [panel, setPopoverOpen]);

  useEffect(() => {
    if (!panel) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setPanel(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const field = rootRef.current?.querySelector<HTMLButtonElement>(`[data-field="${panel === "dates" ? "leaving" : panel}"]`);
      setPanel(null);
      field?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  const open = (next: Panel) => {
    setTouched(true);
    placesFade.reset();
    setPanel((current) => (current === next ? null : next));
  };

  const leaving = search.range?.start ?? search.anchor;
  const returning = search.range?.end;
  const travellers = search.adults + search.children;
  const raised = (field: FieldId) => {
    if (panel === "destination") return field === "destination";
    if (panel === "dates") return field === (search.anchor && !search.range ? "returning" : "leaving");
    if (panel === "travellers") return field === "travellers";
    return !touched && field === "leaving";
  };

  return (
    <div className="search" ref={rootRef}>
      <div className="search__bar" role="search" aria-label="Find a trip">
        <Field
          id="destination"
          icon={RiMapPinLine}
          label={search.place ?? "Destination"}
          sub={search.place ? "Change destination" : "Choose the destination"}
          raised={raised("destination")}
          expanded={panel === "destination"}
          controls={`${popId}-destination`}
          onOpen={() => open("destination")}
          wide
        />
        <Field
          id="leaving"
          icon={RiCalendarLine}
          label="Leaving"
          sub={leaving ? shortDate(leaving) : "Add date"}
          raised={raised("leaving")}
          expanded={panel === "dates"}
          controls={`${popId}-dates`}
          onOpen={() => open("dates")}
        />
        <Field
          id="returning"
          icon={RiCalendarLine}
          label="Returning"
          sub={returning ? shortDate(returning) : "Add date"}
          raised={raised("returning")}
          expanded={panel === "dates"}
          controls={`${popId}-dates`}
          onOpen={() => open("dates")}
        />
        <Field
          id="travellers"
          icon={RiGroupLine}
          label="Travellers"
          sub={search.travellersSet ? `${travellers} ${travellers === 1 ? "traveller" : "travellers"}` : "Add travellers"}
          raised={raised("travellers")}
          expanded={panel === "travellers"}
          controls={`${popId}-travellers`}
          onOpen={() => open("travellers")}
        />
        <button
          type="button"
          className="search__send"
          aria-label="Search packages"
          onClick={() => {
            setPanel(null);
            onSubmit();
          }}
        >
          <RiSendPlaneFill className="size-[18px]" aria-hidden />
          <span className="search__send-label">Search packages</span>
        </button>
      </div>

      {panel === "destination" ? (
        <Popover id={`${popId}-destination`} label="Choose a destination" className="search__popover--destination">
          <div className="relative">
            <ul className="search__places" onScroll={placesFade.onScroll}>
              {[null, ...places].map((place) => {
                const selected = search.place === place;
                return (
                  <li key={place ?? "any"}>
                    <button
                      type="button"
                      className="search__place"
                      aria-pressed={selected}
                      autoFocus={selected}
                      onClick={() => {
                        setSearch({ place });
                        setPanel("dates");
                      }}
                    >
                      <span>{place ?? "Any destination"}</span>
                      {selected ? <RiCheckLine className="size-4" aria-hidden /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <ScrollFade progress={placesFade.progress} />
          </div>
        </Popover>
      ) : null}

      {panel === "dates" ? (
        <Popover id={`${popId}-dates`} label="Choose travel dates" className="search__popover--dates">
          <TripCalendar autoFocus onComplete={() => setPanel("travellers")} />
          {search.range || search.anchor ? (
            <TextButton className="search__clear" onClick={() => setSearch({ range: null, anchor: null })}>
              Clear dates
            </TextButton>
          ) : null}
        </Popover>
      ) : null}

      {panel === "travellers" ? (
        <Popover id={`${popId}-travellers`} label="Choose travellers" className="search__popover--travellers">
          <TravellerSteppers />
          <button type="button" className="search__done" onClick={() => setPanel(null)}>
            Done
          </button>
        </Popover>
      ) : null}
    </div>
  );
}
