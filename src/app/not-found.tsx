import { RiFileSearchLine } from "@remixicon/react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <div className="page py-7">
      <div className="rounded-2xl border border-line bg-sheet">
        <EmptyState
          icon={RiFileSearchLine}
          title="This page does not exist"
          action={<ButtonLink href="/">See all requests</ButtonLink>}
        >
          Check the address, or go back to the list of requests.
        </EmptyState>
      </div>
    </div>
  );
}
