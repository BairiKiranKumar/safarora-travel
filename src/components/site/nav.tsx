"use client";

import { useState } from "react";
import { RiMenuLine, RiWhatsappLine } from "@remixicon/react";
import { Drawer, DrawerBody, DrawerHeader } from "@/components/base/drawer/drawer";
import { monogram } from "@/lib/format";
import { useScrolledPast } from "@/lib/hooks";
import { PillButton } from "./buttons";
import { useSite } from "./site-context";

const LINKS = [
  { href: "#packages", label: "Packages" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#contact", label: "Contact" },
];

export function Nav({ forceSolid, onHome, onSection }: { forceSolid: boolean; onHome: () => void; onSection: (id: string) => void }) {
  const { brand, basePath, openEnquiry } = useSite();
  const scrolled = useScrolledPast(0.3);
  const [menuOpen, setMenuOpen] = useState(false);
  const solid = forceSolid || scrolled;

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setMenuOpen(false);
    onSection(href.slice(1));
  };

  return (
    <header className="site-nav" data-solid={solid}>
      <div className="site-nav__left">
        <a
          href={basePath}
          className="site-nav__logo"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            onHome();
          }}
        >
          {brand.name}
        </a>
        <span className="site-nav__divider" aria-hidden />
        <span className="site-nav__area">{brand.area}</span>
      </div>

      <nav className="site-nav__links" aria-label="Main">
        {LINKS.map((link) => (
          <a key={link.href} href={link.href} onClick={(e) => go(e, link.href)} className="site-nav__link">
            {link.label}
          </a>
        ))}
      </nav>

      <div className="site-nav__right">
        <button type="button" className="site-nav__whatsapp" onClick={() => openEnquiry()}>
          <RiWhatsappLine aria-hidden />
          <span className="site-nav__whatsapp-label">WhatsApp</span>
        </button>
        <button type="button" className="site-nav__pill" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
          <RiMenuLine className="size-[18px]" aria-hidden />
          <span className="site-nav__monogram" aria-hidden>
            {monogram(brand.name).slice(0, 1)}
          </span>
        </button>
      </div>

      <Drawer isOpen={menuOpen} onOpenChange={setMenuOpen} placement="end" size="sm" className="font-sans">
        <DrawerHeader title={brand.name} description={brand.tagline} />
        <DrawerBody>
          <nav aria-label="Menu" className="flex flex-col pt-2">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => go(e, link.href)}
                className="border-b border-(--color-ink)/8 py-4 font-display text-site-title-1 text-(--color-ink)"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <PillButton
            block
            icon={RiWhatsappLine}
            className="mt-6"
            onClick={() => {
              setMenuOpen(false);
              openEnquiry();
            }}
          >
            Enquire on WhatsApp
          </PillButton>
        </DrawerBody>
      </Drawer>
    </header>
  );
}
