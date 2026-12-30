/** A grey stand-in for content that is still loading. */
export function Skeleton({ className }: { className: string }) {
  return <span aria-hidden className={`block rounded bg-line motion-safe:animate-pulse ${className}`} />;
}
