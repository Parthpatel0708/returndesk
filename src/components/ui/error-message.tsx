import { RiErrorWarningLine } from "@remixicon/react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { RequestError } from "@/lib/api-client";

/** Shows why something was refused, in the server's own words. */
export function ErrorMessage({ error, children }: { error: RequestError; children?: ReactNode }) {
  const { existingReference } = error.details;
  return (
    <div role="alert" className="flex gap-3 rounded-xl bg-danger-tint px-4 py-3 text-danger-strong">
      <RiErrorWarningLine aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />
      <div>
        <p className="font-medium">{error.message}</p>
        {existingReference && (
          <Link href={`/requests/${existingReference}`} className="mt-1 inline-block font-semibold underline">
            Open {existingReference}
          </Link>
        )}
        {children && <div className="mt-3 flex flex-wrap gap-2 text-ink">{children}</div>}
      </div>
    </div>
  );
}
