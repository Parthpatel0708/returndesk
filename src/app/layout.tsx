import { PackageOpen, Plus } from "lucide-react";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Link from "next/link";
import { Toaster } from "sonner";
import { ButtonLink } from "@/components/ui/button";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "ReturnDesk", template: "%s | ReturnDesk" },
  description: "Work through return and replacement requests for an online store.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <header className="bg-sheet">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5 rounded-lg font-display text-xl font-bold tracking-tight">
              <span className="grid size-9 place-items-center rounded-lg bg-brand text-white">
                <PackageOpen aria-hidden className="size-5" />
              </span>
              ReturnDesk
            </Link>
            <ButtonLink href="/requests/new">
              <Plus aria-hidden className="size-4.5" />
              Raise a request
            </ButtonLink>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9">{children}</main>
        <Toaster position="bottom-center" toastOptions={{ style: { fontFamily: "var(--font-figtree)", fontSize: 15 } }} />
      </body>
    </html>
  );
}
