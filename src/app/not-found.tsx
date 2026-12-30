import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <div className="rounded-2xl bg-sheet">
      <EmptyState icon={SearchX} title="This page does not exist" action={<ButtonLink href="/">See all requests</ButtonLink>}>
        Check the address, or go back to the list of requests.
      </EmptyState>
    </div>
  );
}
