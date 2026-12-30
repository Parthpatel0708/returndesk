import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "ReturnDesk", template: "%s | ReturnDesk" },
  description: "Work through return and replacement requests for an online store.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <header className="border-b-4 border-tape bg-courier text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="label-type text-2xl">
              ReturnDesk
            </Link>
            <ButtonLink href="/requests/new" variant="onColor">
              Raise a request
            </ButtonLink>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
