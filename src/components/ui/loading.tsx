export function Loading({ label }: { label: string }) {
  return (
    <p role="status" className="animate-pulse border border-line bg-sheet px-4 py-12 text-center text-ink-soft">
      {label}…
    </p>
  );
}
