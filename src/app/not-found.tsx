import type { Metadata } from "next";
import Link from "next/link";
import { pillButtonClassName } from "@/components/site/buttons";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">Error 404</p>
      <h1>This page has wandered off.</h1>
      <p>The link may be old or mistyped. Check the address, or start again from the home page.</p>
      <Link className={pillButtonClassName()} href="/">
        Back to the home page
      </Link>
    </main>
  );
}
