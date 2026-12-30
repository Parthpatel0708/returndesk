import Link from "next/link";
import type { ReactNode } from "react";
import type { RequestError } from "@/lib/api-client";

/** Shows why something was refused, in the server's own words. */
export function ErrorMessage({ error, children }: { error: RequestError; children?: ReactNode }) {
  const { existingReference } = error.details;
  return (
    <div role="alert" className="border-l-4 border-danger bg-danger-tint px-4 py-3">
      <p className="font-medium text-danger">{error.message}</p>
      {existingReference && (
        <Link href={`/requests/${existingReference}`} className="mt-1 inline-block font-semibold underline">
          Open {existingReference}
        </Link>
      )}
      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
