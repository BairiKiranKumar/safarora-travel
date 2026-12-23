import { describe, expect, it } from "vitest";
import { buildEnquiryMessage, buildWhatsAppAction, describeTravellers, formatIsoDate } from "./whatsapp";

describe("buildEnquiryMessage", () => {
  it("writes every field in order", () => {
    const message = buildEnquiryMessage("Safarora", {
      name: "Asha",
      destination: "Switzerland",
      leaving: "2027-05-12",
      returning: "2027-05-18",
      adults: 2,
      note: "Honeymoon, vegetarian food",
    });
    expect(message).toBe(
      [
        "Hi Safarora, I'd like to plan a trip.",
        "Name: Asha",
        "Destination: Switzerland",
        "When: 12 May 2027 to 18 May 2027",
        "Travellers: 2 adults",
        "Note: Honeymoon, vegetarian food",
      ].join("\n"),
    );
  });

  it("leaves out missing and blank fields", () => {
    expect(buildEnquiryMessage("Safarora")).toBe("Hi Safarora, I'd like to plan a trip.");
    expect(buildEnquiryMessage("Safarora", { name: "   ", note: "", adults: 0 })).toBe("Hi Safarora, I'd like to plan a trip.");
  });

  it("handles a leaving date without a return date", () => {
    expect(buildEnquiryMessage("Safarora", { leaving: "2027-01-03" })).toContain("When: from 3 Jan 2027");
  });

  it("collapses whitespace in free text", () => {
    expect(buildEnquiryMessage("Safarora", { note: "  two\n\nkids   and a pram " })).toContain("Note: two kids and a pram");
  });
});

describe("travellers and dates", () => {
  it("describes adults and children", () => {
    expect(describeTravellers(1, 0)).toBe("1 adult");
    expect(describeTravellers(2, 1)).toBe("2 adults, 1 child");
    expect(describeTravellers(0, 3)).toBe("3 children");
    expect(describeTravellers()).toBe("");
  });

  it("formats ISO dates and passes anything else through", () => {
    expect(formatIsoDate("2026-12-01")).toBe("1 Dec 2026");
    expect(formatIsoDate("soon")).toBe("soon");
  });
});

describe("buildWhatsAppAction", () => {
  const message = buildEnquiryMessage("Safarora", { name: "Ravi & Priya", note: "Need 2 rooms? 😊 తెలుగు ok #1" });

  it("never produces a link in preview mode, even with a number", () => {
    const action = buildWhatsAppAction("preview", "+919999999999", message);
    expect(action).toEqual({ kind: "preview", message });
    expect(JSON.stringify(action)).not.toContain("wa.me");
  });

  it("builds an encoded wa.me link in live mode", () => {
    const action = buildWhatsAppAction("live", "+91 99999 99999", message);
    expect(action.kind).toBe("live");
    if (action.kind !== "live") return;
    expect(action.url.startsWith("https://wa.me/919999999999?text=")).toBe(true);
    const text = new URL(action.url).searchParams.get("text");
    expect(text).toBe(message);
    expect(action.url).not.toContain(" ");
    expect(action.url.split("?")[1].split("&")).toHaveLength(1);
    expect(action.url).toContain("%26");
    expect(action.url).toContain("%0A");
  });

  it("falls back to preview when live mode has no usable number", () => {
    expect(buildWhatsAppAction("live", undefined, message).kind).toBe("preview");
    expect(buildWhatsAppAction("live", "12", message).kind).toBe("preview");
  });
});
