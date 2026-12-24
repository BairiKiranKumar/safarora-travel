"use client";

import { useState } from "react";
import { RiCheckLine, RiFileCopyLine, RiWhatsappLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useSite } from "./site-context";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function EnquiryDialog() {
  const { brand, enquiry, closeEnquiry } = useSite();
  const [copied, setCopied] = useState(false);

  return (
    <Modal
      isOpen={enquiry !== null}
      onOpenChange={(open) => {
        if (!open) {
          closeEnquiry();
          setCopied(false);
        }
      }}
      size="md"
      className="font-sans"
    >
      {enquiry ? (
        <>
          <ModalHeader
            title={enquiry.kind === "preview" ? "Your WhatsApp message" : "Continue on WhatsApp"}
            description={
              enquiry.kind === "preview"
                ? `Demo: nothing has been sent. This is the exact message ${brand.name} would receive.`
                : "Your browser blocked the new tab. Open WhatsApp with the link below, then press send there."
            }
          />
          <ModalBody>
            <pre
              data-testid="enquiry-message"
              className="whitespace-pre-wrap rounded-[14px] bg-(--color-peach-light) p-4 font-sans text-site-body text-(--color-ink)"
            >
              {enquiry.message}
            </pre>
            <p className="sr-only" role="status" aria-live="polite">
              {copied ? "Message copied" : ""}
            </p>
          </ModalBody>
          <ModalFooter>
            {enquiry.kind === "live" ? (
              <a
                href={enquiry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative inline-flex h-9 items-center justify-center gap-1 rounded-2lg bg-(--color-ink) px-3 text-body-medium text-white before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']"
              >
                <RiWhatsappLine className="size-5" aria-hidden /> Open WhatsApp
              </a>
            ) : null}
            <Button
              variant="primary"
              className="relative before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']"
              leadingIcon={copied ? RiCheckLine : RiFileCopyLine}
              onClick={async () => setCopied(await copyText(enquiry.message))}
            >
              {copied ? "Copied" : "Copy message"}
            </Button>
          </ModalFooter>
        </>
      ) : null}
    </Modal>
  );
}
