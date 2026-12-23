"use client";

import { RiAddLine, RiSubtractLine } from "@remixicon/react";
import { getLocalTimeZone, today } from "@internationalized/date";
import { DateRangeCalendar } from "@/components/base/date-picker/date-calendar";
import { useSite, type DateRange } from "./site-context";

export function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="stepper">
      <div className="stepper__label">
        <span>{label}</span>
        {hint ? <span className="stepper__hint">{hint}</span> : null}
      </div>
      <div className="stepper__controls" role="group" aria-label={label}>
        <button type="button" className="stepper__button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <RiSubtractLine className="size-4" aria-hidden />
        </button>
        <output className="stepper__value" aria-live="polite">
          {value}
        </output>
        <button type="button" className="stepper__button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <RiAddLine className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** Range calendar bound to the shared search: first click sets leaving, second sets returning. */
export function TripCalendar({ onComplete, autoFocus }: { onComplete?: (range: DateRange) => void; autoFocus?: boolean }) {
  const { search, setSearch } = useSite();
  const now = today(getLocalTimeZone());
  return (
    <DateRangeCalendar
      aria-label="Travel dates"
      visibleMonths={1}
      firstDayOfWeek="mon"
      showToday={false}
      autoFocus={autoFocus}
      minValue={search.anchor ?? now}
      value={search.range}
      onAnchorChange={(anchor) => {
        if (anchor) setSearch({ anchor, range: null });
        else setSearch({ anchor: null });
      }}
      onChange={(range) => {
        if (!range) return;
        const next = { start: range.start, end: range.end };
        setSearch({ range: next, anchor: null });
        onComplete?.(next);
      }}
    />
  );
}

export function TravellerSteppers() {
  const { search, setSearch } = useSite();
  return (
    <div className="flex flex-col gap-4">
      <Stepper label="Adults" hint="13+" value={search.adults} min={1} max={20} onChange={(adults) => setSearch({ adults, travellersSet: true })} />
      <Stepper label="Children" hint="2–12" value={search.children} min={0} max={10} onChange={(children) => setSearch({ children, travellersSet: true })} />
    </div>
  );
}
