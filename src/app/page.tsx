import { Suspense } from "react";
import { RequestList } from "@/components/requests/request-list";
import { Loading } from "@/components/ui/loading";

export default function RequestsPage() {
  return (
    <>
      <h1 className="label-type mb-4 text-3xl">Return requests</h1>
      {/* The list reads its filters from the address, which is only known in the browser. */}
      <Suspense fallback={<Loading label="Loading requests" />}>
        <RequestList />
      </Suspense>
    </>
  );
}
