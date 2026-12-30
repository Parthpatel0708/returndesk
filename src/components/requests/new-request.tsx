"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ButtonLink } from "@/components/ui/button";
import { apiFetch } from "@/lib/api-client";
import type { RequestWithNotes } from "@/types/return-request";
import { RequestForm } from "./request-form";

export function NewRequest() {
  const router = useRouter();

  async function create(details: Record<string, unknown>) {
    const { data } = await apiFetch<{ data: RequestWithNotes }>("/api/requests", { method: "POST", body: details });
    toast.success(`${data.reference} raised`);
    router.push(`/requests/${data.reference}`);
  }

  return (
    <div className="page max-w-3xl py-8">
      <h1 className="mb-1 text-3xl">Raise a request</h1>
      <p className="mb-6 text-ink-soft">The reference number is created when you save.</p>
      <RequestForm
        submitLabel="Raise request"
        onSubmit={create}
        cancel={
          <ButtonLink variant="secondary" href="/">
            Cancel
          </ButtonLink>
        }
      />
    </div>
  );
}
