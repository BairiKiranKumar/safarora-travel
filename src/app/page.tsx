import { Button } from "@/components/base/buttons/button";
import { DateRangeCalendar } from "@/components/base/date-picker/date-calendar";
import { Input } from "@/components/base/input/input";

export default function ThemeCheck() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-10">
      <h1 className="font-display text-4xl">Theme check</h1>
      <Button>Enquire on WhatsApp</Button>
      <Input label="Name" placeholder="Your name" />
      <DateRangeCalendar aria-label="Dates" visibleMonths={1} firstDayOfWeek="mon" />
    </main>
  );
}
