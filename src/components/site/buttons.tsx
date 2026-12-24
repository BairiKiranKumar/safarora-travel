import type { ButtonHTMLAttributes, ComponentType } from "react";
import { RiHeartFill, RiHeartLine } from "@remixicon/react";
import { cx } from "@/utils/cx";

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function pillButtonClassName({ block = false, size = "medium" }: { block?: boolean; size?: "medium" | "large" } = {}, className?: string) {
  return cx("site-pill-button", block && "site-pill-button--block", size === "large" && "site-pill-button--large", className);
}

export function PillButton({
  block,
  size,
  icon: Icon,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps & { block?: boolean; size?: "medium" | "large"; icon?: Icon }) {
  return (
    <button type={type} className={pillButtonClassName({ block, size }, className)} {...props}>
      {Icon ? <Icon className="size-5 shrink-0" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function OutlineButton({ className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cx("site-outline-button", className)} {...props} />;
}

export function ChipButton({ pressed, className, type = "button", ...props }: ButtonProps & { pressed: boolean }) {
  return <button type={type} aria-pressed={pressed} className={cx("site-chip", className)} {...props} />;
}

export function TagButton({ icon: Icon, className, children, type = "button", ...props }: ButtonProps & { icon: Icon }) {
  return (
    <button type={type} className={cx("site-tag-button", className)} {...props}>
      {children}
      <Icon className="size-3.5 shrink-0" aria-hidden />
    </button>
  );
}

export function TextButton({ className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cx("site-text-button", className)} {...props} />;
}

export function RoundButton({
  icon: Icon,
  iconSize = "small",
  className,
  type = "button",
  ...props
}: ButtonProps & { icon: Icon; iconSize?: "small" | "medium"; "aria-label": string }) {
  return (
    <button type={type} className={cx("site-round-button", className)} {...props}>
      <Icon className={iconSize === "small" ? "size-4" : "size-5"} aria-hidden />
    </button>
  );
}

export function HeartButton({ liked, label, className, ...props }: Omit<ButtonProps, "children"> & { liked: boolean; label: string }) {
  const Icon = liked ? RiHeartFill : RiHeartLine;
  return (
    <button type="button" className={cx("site-heart", className)} data-liked={liked} aria-pressed={liked} aria-label={label} {...props}>
      <Icon className="size-4" aria-hidden />
    </button>
  );
}
