"use client";

import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/lib/hooks";

const CLICKABLE = "a, button, [role='button'], [role='option'], [role='gridcell'], label, select, summary, [data-cursor='hover']";
const TEXT_FIELD = "input:not([type='button']):not([type='submit']):not([type='checkbox']):not([type='radio']), textarea, [contenteditable='true']";

/** design.md section 2: a grey dot that follows a mouse or trackpad. */
export function Cursor() {
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!finePointer) return;
    const el = dot.current;
    if (!el) return;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");
    if (new URLSearchParams(window.location.search).has("rec")) root.classList.add("cursor-rec");

    let pressed = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      el.dataset.visible = "true";
      if (pressed) return;
      const target = e.target instanceof Element ? e.target : null;
      el.dataset.state = target?.closest(TEXT_FIELD) ? "text" : target?.closest(CLICKABLE) ? "hover" : "idle";
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || el.dataset.state === "text") return;
      pressed = true;
      el.dataset.state = "down";
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pressed = false;
      const target = e.target instanceof Element ? e.target : null;
      el.dataset.state = target?.closest(CLICKABLE) ? "hover" : "idle";
    };
    const leave = () => (el.dataset.visible = "false");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      root.classList.remove("has-custom-cursor", "cursor-rec");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("pointerleave", leave);
    };
  }, [finePointer]);

  if (!finePointer) return null;
  return <div ref={dot} className="site-cursor" data-state="idle" data-visible="false" aria-hidden />;
}
