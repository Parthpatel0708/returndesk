import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="border border-line bg-sheet px-4 py-12 text-center">
      <h1 className="label-type text-2xl">This page does not exist</h1>
      <p className="mt-2 mb-6 text-ink-soft">Check the address, or go back to the list of requests.</p>
      <ButtonLink href="/">See all requests</ButtonLink>
    </div>
  );
}
