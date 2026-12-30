import { Suspense } from "react";
import { RequestList } from "@/components/requests/request-list";
import { RequestTableSkeleton } from "@/components/requests/request-table";

export default function RequestsPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl sm:text-4xl">Return requests</h1>
      {/* The list reads its filters from the address, which is only known in the browser. */}
      <Suspense fallback={<RequestTableSkeleton />}>
        <RequestList />
      </Suspense>
    </>
  );
}
