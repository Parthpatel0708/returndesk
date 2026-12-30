import type { Metadata } from "next";
import { NewRequest } from "@/components/requests/new-request";

export const metadata: Metadata = { title: "Raise a request" };

export default function NewRequestPage() {
  return <NewRequest />;
}
