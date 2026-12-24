import { withBasePath } from "@/lib/paths";

export function FooterArt() {
  return (
    <div className="footer__art w-full" aria-hidden>
      <picture className="footer__sketch block w-full">
        <source srcSet={withBasePath("/images/footer-sketch.avif")} type="image/avif" />
        <img
          src={withBasePath("/images/footer-sketch.webp")}
          width={1313}
          height={419}
          alt=""
          loading="lazy"
          decoding="async"
          className="footer__sketch-img block h-auto w-full"
        />
      </picture>
    </div>
  );
}
