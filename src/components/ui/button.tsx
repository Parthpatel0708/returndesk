import Link from "next/link";
import type { ComponentProps } from "react";

const BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded px-4 font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS = {
  primary: "bg-courier text-white hover:bg-courier-dark",
  secondary: "border border-ink-soft bg-sheet hover:bg-desk",
  danger: "border border-danger bg-sheet text-danger hover:bg-danger-tint",
  onColor: "bg-tape text-ink hover:bg-white",
};

type Variant = { variant?: keyof typeof VARIANTS };

export function Button({ variant = "primary", type = "button", ...props }: ComponentProps<"button"> & Variant) {
  return <button type={type} className={`${BASE} ${VARIANTS[variant]}`} {...props} />;
}

export function ButtonLink({ variant = "primary", ...props }: ComponentProps<typeof Link> & Variant) {
  return <Link className={`${BASE} ${VARIANTS[variant]}`} {...props} />;
}
