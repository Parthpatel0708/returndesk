"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Requests" },
  { href: "/dashboard", label: "Dashboard" },
];

export function SiteNav() {
  const isDashboard = usePathname() === "/dashboard";
  return (
    <nav aria-label="Main" className="flex gap-1 max-md:order-last max-md:basis-full md:mr-auto md:ml-4">
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={(href === "/dashboard") === isDashboard ? "page" : undefined}
          className="flex min-h-10 items-center rounded-xl px-3.5 font-medium hover:bg-canvas aria-[current=page]:bg-brand-tint aria-[current=page]:ring-1 aria-[current=page]:ring-brand aria-[current=page]:ring-inset"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
