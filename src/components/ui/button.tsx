import Link from "next/link";
import type { ComponentProps } from "react";

const BASE =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45";

const VARIANTS = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-line bg-sheet hover:border-ink-soft",
  danger: "bg-danger text-white hover:bg-[#8f1c16]",
  dangerQuiet: "border border-line bg-sheet text-danger hover:border-danger",
};

type Variant = { variant?: keyof typeof VARIANTS };

export function Button({ variant = "primary", type = "button", ...props }: ComponentProps<"button"> & Variant) {
  return <button type={type} className={`${BASE} ${VARIANTS[variant]}`} {...props} />;
}

export function ButtonLink({ variant = "primary", ...props }: ComponentProps<typeof Link> & Variant) {
  return <Link className={`${BASE} ${VARIANTS[variant]}`} {...props} />;
}
