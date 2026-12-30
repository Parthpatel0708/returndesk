import { Suspense } from "react";
import { RequestList } from "@/components/requests/request-list";

export default function RequestsPage() {
  // The list reads its filters from the address, which is only known in the browser.
  return (
    <Suspense fallback={<div className="h-48 bg-brand" />}>
      <RequestList />
    </Suspense>
  );
}
