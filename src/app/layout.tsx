import { RiAddLine, RiBox3Line } from "@remixicon/react";
import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import Link from "next/link";
import { Toaster } from "sonner";
import { SiteNav } from "@/components/site-nav";
import { ButtonLink } from "@/components/ui/button";
import "./globals.css";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "ReturnDesk", template: "%s | ReturnDesk" },
  description: "Work through return and replacement requests for an online store.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <header className="bg-sheet">
          <div className="page flex min-h-16 flex-wrap items-center justify-between gap-x-2 gap-y-2 py-2.5">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg text-xl font-semibold tracking-tight"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-brand text-ink">
                <RiBox3Line aria-hidden className="size-5" />
              </span>
              ReturnDesk
            </Link>
            <SiteNav />
            <ButtonLink href="/requests/new" variant="ink">
              <RiAddLine aria-hidden className="size-4.5" />
              Raise a request
            </ButtonLink>
          </div>
        </header>
        <main>{children}</main>
        <Toaster
          position="bottom-center"
          toastOptions={{ style: { fontFamily: "var(--font-outfit)", fontSize: 15 } }}
        />
      </body>
    </html>
  );
}
