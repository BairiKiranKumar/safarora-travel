"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { RiPauseFill, RiPlayFill } from "@remixicon/react";
import type { HeroSlide } from "@/brands/types";
import { objectPosition, type ImageEntry } from "@/content/image-types";
import { easeInOutCubic, useReducedMotion } from "@/lib/hooks";

const WIPE_MS = 1250;
const ADVANCE_MS = 5200;
/** Rail order, top to bottom: slide 3, slide 2, slide 1. */
const RAIL_ORDER = [2, 1, 0];

type Geometry = { vw: number; heroH: number };

function railLayout({ vw, heroH }: Geometry, active: number) {
  const big = Math.min(190, Math.max(96, vw * 0.113));
  const small = Math.min(92, Math.max(46, vw * 0.054));
  const gap = Math.max(8, vw * 0.009);
  const cx = vw * 0.855;
  let y = 74 + heroH * 0.085;
  const thumbs: Record<number, { left: number; top: number; size: number }> = {};
  for (const index of RAIL_ORDER) {
    const size = index === active ? big : small;
    thumbs[index] = { left: cx - size / 2, top: y, size };
    y += size + gap;
  }
  const a = thumbs[active];
  const cy = a.top + a.size / 2;
  const connectorW = Math.max(40, vw * 0.047);
  const connectorRight = a.left - vw * 0.008;
  return {
    thumbs,
    cx,
    cy,
    inner: big / 2 + vw * 0.05,
    outer: big / 2 + vw * 0.108,
    connector: { left: connectorRight - connectorW, width: connectorW },
    captionRight: vw - (connectorRight - connectorW - 16),
  };
}

function Photo({ entry, priority, load }: { entry: ImageEntry; priority: boolean; load: boolean }) {
  if (!load) return null;
  return (
    <picture>
      {entry.mobile ? <source media="(max-width: 640px)" srcSet={entry.mobile.src} width={entry.mobile.width} height={entry.mobile.height} /> : null}
      <img
        src={entry.large.src}
        srcSet={`${entry.small.src} ${entry.small.width}w, ${entry.large.src} ${entry.large.width}w`}
        sizes="106vw"
        width={entry.large.width}
        height={entry.large.height}
        alt=""
        fetchPriority={priority ? "high" : "auto"}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        style={{ objectPosition: objectPosition(entry) }}
      />
    </picture>
  );
}

export function Hero({
  heading,
  slides,
  images,
  cloud,
  search,
  deferImages,
  paused: externallyPaused,
}: {
  heading: string;
  slides: HeroSlide[];
  images: Record<string, ImageEntry>;
  cloud: ImageEntry;
  search: ReactNode;
  deferImages: boolean;
  paused: boolean;
}) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [wiping, setWiping] = useState(false);
  const [captionShown, setCaptionShown] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [intro, setIntro] = useState<"pending" | "run">("pending");
  const [loadRest, setLoadRest] = useState(false);
  const [geo, setGeo] = useState<Geometry>({ vw: 1440, heroH: 900 });

  const rootRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mistRef = useRef<HTMLDivElement>(null);
  const bankRef = useRef<HTMLDivElement>(null);
  const topCloudRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const anim = useRef({
    wipe: null as null | { from: number; to: number; start: number },
    live: 0,
    liveSince: 0,
    pointer: { x: 0, y: 0 },
    parallax: { x: 0, y: 0 },
    visible: true,
  });

  useLayoutEffect(() => {
    const measure = () => {
      const h = rootRef.current?.offsetHeight ?? window.innerHeight;
      setGeo({ vw: document.documentElement.clientWidth, heroH: h });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setIntro("run"));
    const caption = setTimeout(() => setCaptionShown(true), 900);
    let rest = 0;
    const queueRest = () => {
      rest = window.setTimeout(() => setLoadRest(true), 800);
    };
    if (document.readyState === "complete") queueRest();
    else window.addEventListener("load", queueRest, { once: true });
    anim.current.liveSince = performance.now();
    return () => {
      window.removeEventListener("load", queueRest);
      cancelAnimationFrame(raf);
      clearTimeout(caption);
      clearTimeout(rest);
    };
  }, []);

  /* One loop drives the wipe, Ken Burns, pointer parallax and scroll layers. */
  useEffect(() => {
    let frame = 0;
    const a = anim.current;
    const setPhoto = (i: number, scale: number, tx: number, ty = 0) => {
      const el = photoRefs.current[i];
      if (el) el.style.transform = `translate3d(${tx}%, ${ty}%, 0) scale(${scale})`;
    };

    const tick = (now: number) => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const heroH = rootRef.current?.offsetHeight ?? vh;
      if (y < heroH * 1.5) {
        const stack = stackRef.current;
        if (stack) stack.style.transform = reduced ? "" : `translate3d(0, ${y * 0.42}px, 0)`;
        if (bankRef.current) bankRef.current.style.transform = reduced ? "" : `translate3d(0, ${-y * 0.38}px, 0) scale(${1 + (0.35 * y) / vh})`;
        if (topCloudRef.current) {
          topCloudRef.current.style.opacity = String(Math.min(1, y / (0.45 * vh)));
          topCloudRef.current.style.transform = reduced ? "scaleY(-1)" : `translate3d(0, ${-y * 0.3}px, 0) scaleY(-1)`;
        }
        if (railRef.current) {
          railRef.current.style.transform = reduced ? "" : `translate3d(0, ${y * 0.2}px, 0)`;
          railRef.current.style.opacity = String(Math.max(0, 1 - y / (0.5 * vh)));
        }
      }

      a.parallax.x += (a.pointer.x - a.parallax.x) * 0.06;
      a.parallax.y += (a.pointer.y - a.parallax.y) * 0.06;

      if (a.wipe) {
        const t = Math.min(1, (now - a.wipe.start) / WIPE_MS);
        const p = easeInOutCubic(t);
        const edge = p * 135;
        const mask = `linear-gradient(to left, #000 0%, #000 ${edge - 35}%, rgba(0,0,0,.6) ${edge - 17.5}%, transparent ${edge}%)`;
        const incoming = slideRefs.current[a.wipe.to];
        if (incoming) {
          incoming.style.maskImage = mask;
          incoming.style.webkitMaskImage = mask;
        }
        setPhoto(a.wipe.to, 1.12 - 0.08 * p, 2 * (1 - p));
        setPhoto(a.wipe.from, 1.04 + 0.05 * p, -2 * p);
        const mist = mistRef.current;
        if (mist) {
          const centreFromRight = edge - 17.5;
          mist.style.transform = `translate3d(${100 - centreFromRight - 17}vw, 0, 0)`;
          mist.style.opacity = String(0.95 * Math.sin(Math.PI * t));
        }
        if (t >= 1) {
          const { from, to } = a.wipe;
          a.wipe = null;
          if (incoming) {
            incoming.style.maskImage = "";
            incoming.style.webkitMaskImage = "";
          }
          slideRefs.current.forEach((el, i) => {
            if (!el) return;
            el.dataset.state = i === to ? "live" : "hidden";
          });
          setPhoto(from, 1.04, 0);
          if (mist) mist.style.opacity = "0";
          a.live = to;
          a.liveSince = now;
          setWiping(false);
        }
      } else if (!reduced) {
        const kb = Math.min(12, (now - a.liveSince) / 1000) * 0.0035;
        setPhoto(a.live, 1.04 + kb, a.parallax.x * 0.6, a.parallax.y * 0.5);
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  const goTo = useCallback(
    (next: number) => {
      const a = anim.current;
      if (a.wipe || next === a.live) return;
      const from = a.live;
      setActive(next);
      setCaptionShown(false);
      if (reduced) {
        slideRefs.current.forEach((el, i) => {
          if (el) el.dataset.state = i === next ? "live" : "hidden";
        });
        a.live = next;
        a.liveSince = performance.now();
        setCaptionShown(true);
        return;
      }
      slideRefs.current.forEach((el, i) => {
        if (!el) return;
        el.dataset.state = i === next ? "incoming" : i === from ? "outgoing" : "hidden";
        if (i === next) {
          el.style.maskImage = "linear-gradient(to left, transparent 0%, transparent 100%)";
          el.style.webkitMaskImage = el.style.maskImage;
        }
      });
      setWiping(true);
      a.wipe = { from, to: next, start: performance.now() };
    },
    [reduced],
  );

  useEffect(() => {
    if (wiping) return;
    const t = setTimeout(() => setCaptionShown(true), 650);
    return () => clearTimeout(t);
  }, [wiping, active]);

  const autoPaused = userPaused || interacting || externallyPaused || reduced;
  useEffect(() => {
    if (autoPaused || wiping) return;
    const t = setTimeout(() => {
      if (document.visibilityState === "visible") goTo((anim.current.live + 1) % slides.length);
    }, ADVANCE_MS);
    return () => clearTimeout(t);
  }, [autoPaused, wiping, active, goTo, slides.length]);

  const layout = railLayout(geo, active);
  const entry = (key: string) => images[key];

  return (
    <section
      className="hero"
      aria-label="Featured trips"
      data-intro={intro}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        anim.current.pointer = { x: (e.clientX / window.innerWidth - 0.5) * 2, y: (e.clientY / window.innerHeight - 0.5) * 2 };
      }}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInteracting(false);
      }}
    >
      <h1 className="sr-only">{heading}</h1>
      <div className="hero__clip" ref={rootRef}>
        <div className="hero__stack" ref={stackRef}>
          {slides.map((slide, i) => (
            <div
              key={i}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              className="hero__slide"
              data-state={i === 0 ? "live" : "hidden"}
              data-slide={i}
              aria-hidden={i !== active}
            >
              <div
                className="hero__photo"
                ref={(el) => {
                  photoRefs.current[i] = el;
                }}
              >
                <Photo entry={entry(slide.image)} priority={i === 0} load={!deferImages && (i === 0 || loadRest)} />
              </div>
              <div className="hero__tint" />
              <div
                className={`hero__title hero__title--${slide.title.length === 2 ? "split" : "line"}`}
                style={{ "--longest": Math.max(...slide.title.flatMap((l) => l.split(" ").map((w) => w.length))) } as CSSProperties}
                aria-hidden
              >
                {slide.title.map((line, li) => (
                  <span key={li} className="hero__title-line">
                    {line.split(" ").map((word, wi) => (
                      <span key={wi} className="hero__word">
                        <span className="hero__word-inner" style={{ "--d": `${250 + (li * 3 + wi) * 90}ms` } as CSSProperties}>
                          {word}
                        </span>
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="hero__mist" ref={mistRef} aria-hidden />
        </div>

        <link rel="preload" as="image" href={cloud.small.src} media="(max-width: 640px)" fetchPriority="high" />
        <link rel="preload" as="image" href={cloud.large.src} media="(min-width: 641px)" fetchPriority="high" />
        <div className="hero__bank" ref={bankRef} aria-hidden style={{ "--cloud": `url(${cloud.large.src})`, "--cloud-sm": `url(${cloud.small.src})` } as CSSProperties}>
          <div className="hero__cloud hero__cloud--back" />
          <div className="hero__cloud hero__cloud--front" />
        </div>
        <div className="hero__top-clouds" ref={topCloudRef} aria-hidden style={{ "--cloud": `url(${cloud.large.src})`, "--cloud-sm": `url(${cloud.small.src})` } as CSSProperties}>
          <div className="hero__cloud" />
        </div>
        <div className="hero__fade" aria-hidden />

        <div className="hero__rail" ref={railRef}>
          <span
            className="hero__ring"
            aria-hidden
            style={{ left: layout.cx - layout.inner, top: layout.cy - layout.inner, width: layout.inner * 2, height: layout.inner * 2 }}
          />
          <span
            className="hero__ring"
            aria-hidden
            style={{ left: layout.cx - layout.outer, top: layout.cy - layout.outer, width: layout.outer * 2, height: layout.outer * 2 }}
          />
          <span
            className="hero__connector"
            aria-hidden
            data-shown={!wiping && captionShown}
            style={{ left: layout.connector.left, width: layout.connector.width, top: layout.cy - 1.5 }}
          />
          <div className="hero__caption" data-shown={!wiping && captionShown} style={{ right: layout.captionRight, top: layout.cy }}>
            <span className="hero__caption-bar" aria-hidden />
            <div className="hero__caption-text">
              <p className="hero__caption-heading">{slides[active].caption.heading}</p>
              <p className="hero__caption-body">{slides[active].caption.text}</p>
            </div>
          </div>
          <div role="group" aria-label="Choose a slide">
            {RAIL_ORDER.map((index, order) => {
              const t = layout.thumbs[index];
              const thumb = entry(slides[index].thumb);
              return (
                <button
                  key={index}
                  type="button"
                  className="hero__thumb"
                  data-active={index === active}
                  aria-label={`Show slide ${index + 1}: ${slides[index].caption.heading}`}
                  aria-pressed={index === active}
                  onClick={() => goTo(index)}
                  style={{ left: t.left, top: t.top, width: t.size, height: t.size, "--i": order } as CSSProperties}
                >
                  <span className="hero__thumb-inner">
                    <img src={thumb.small.src} width={thumb.small.width} height={thumb.small.height} alt="" loading="lazy" style={{ objectPosition: objectPosition(thumb) }} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="hero__search">
        {reduced ? null : (
          <button
            type="button"
            className="hero__pause"
            aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
            aria-pressed={userPaused}
            onClick={() => setUserPaused((p) => !p)}
          >
            {userPaused ? <RiPlayFill className="size-4" aria-hidden /> : <RiPauseFill className="size-4" aria-hidden />}
          </button>
        )}
        {search}
      </div>
    </section>
  );
}
