import type { ReactNode } from "react";

export function Card({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-sheet p-5 sm:p-6">
      <h2 className="text-lg">{title}</h2>
      <p className="mt-0.5 text-[0.9375rem] text-ink-soft">{note}</p>
      {children}
    </section>
  );
}
