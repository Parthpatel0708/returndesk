import Link from "next/link";
import type { ComponentProps } from "react";

const BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45";

const VARIANTS = {
  primary: "bg-brand text-ink shadow-press hover:bg-brand-hover",
  ink: "bg-ink text-white hover:bg-ink/85",
  secondary: "border border-control bg-sheet hover:border-ink",
  danger: "bg-danger text-white hover:bg-danger-strong",
  dangerQuiet: "border border-control bg-sheet text-danger-strong hover:border-danger-strong",
};

type Variant = { variant?: keyof typeof VARIANTS };

export function Button({ variant = "primary", type = "button", ...props }: ComponentProps<"button"> & Variant) {
  return <button type={type} className={`${BASE} ${VARIANTS[variant]}`} {...props} />;
}

export function ButtonLink({ variant = "primary", ...props }: ComponentProps<typeof Link> & Variant) {
  return <Link className={`${BASE} ${VARIANTS[variant]}`} {...props} />;
}
