"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Loading } from "@/components/ui/loading";
import { REASON_LABELS, RESOLUTION_LABELS } from "@/constants/return-request";
import { useApi } from "@/hooks/use-api";
import { apiFetch, requestPath, RequestError } from "@/lib/api-client";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { Note, RequestWithNotes } from "@/types/return-request";
import { LifecycleTrack } from "./lifecycle-track";
import { RequestActions, type Transition } from "./request-actions";
import { RequestForm } from "./request-form";
import { RequestNotes } from "./request-notes";
import { StatusBadge } from "./status-badge";

type RequestResponse = { data: RequestWithNotes };

export function RequestDetail({ reference }: { reference: string }) {
  const router = useRouter();
  const { data, error: loadError, isLoading, reload, setData } = useApi<RequestResponse>(requestPath(reference));
  const [actionError, setActionError] = useState<RequestError | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  if (loadError && !isLoading) {
    return (
      <ErrorMessage error={loadError}>
        {loadError.status !== 404 && (
          <Button variant="secondary" onClick={reload}>
            Try again
          </Button>
        )}
        <ButtonLink variant="secondary" href="/">
          See all requests
        </ButtonLink>
      </ErrorMessage>
    );
  }
  if (!data) return <Loading label="Loading request" />;
  const request = data.data;

  async function act(action: () => Promise<void>) {
    setIsBusy(true);
    setActionError(null);
    try {
      await action();
    } catch (refusal) {
      const error = refusal as RequestError;
      setActionError(error);
      // A conflict means the request changed since this page loaded, so show where it is now.
      if (error.status === 409) reload();
    } finally {
      setIsBusy(false);
    }
  }

  const transition = (body: Transition) =>
    act(async () => {
      setData(
        await apiFetch<RequestResponse>(requestPath(reference, "/transitions"), { method: "POST", body }),
      );
    });

  const remove = () =>
    act(async () => {
      await apiFetch<void>(requestPath(reference), { method: "DELETE" });
      router.push("/");
    });

  async function saveDetails(details: Record<string, unknown>) {
    setData(await apiFetch<RequestResponse>(requestPath(reference), { method: "PATCH", body: details }));
    setIsEditing(false);
  }

  async function addNote(body: string) {
    const { data: note } = await apiFetch<{ data: Note }>(requestPath(reference, "/notes"), {
      method: "POST",
      body: { body },
    });
    setData({ data: { ...request, notes: [...request.notes, note] } });
  }

  if (isEditing) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="label-type mb-4 text-3xl">Edit {request.reference}</h1>
        <RequestForm
          initial={request}
          submitLabel="Save changes"
          onSubmit={saveDetails}
          cancel={
            <Button
              variant="secondary"
              onClick={() => {
                setIsEditing(false);
                reload();
              }}
            >
              Cancel
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link href="/" className="inline-block py-1 font-medium text-courier underline">
        All requests
      </Link>
      <section className="space-y-5 border border-line bg-sheet p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="label-type text-4xl">{request.reference}</h1>
          <StatusBadge status={request.status} />
        </div>
        <LifecycleTrack status={request.status} />
        {actionError && <ErrorMessage error={actionError} />}
        {/* The key closes an open confirmation once the status has changed. */}
        <RequestActions
          key={request.status}
          allowed={request.allowedActions}
          isBusy={isBusy}
          onTransition={transition}
          onEdit={() => {
            setActionError(null);
            setIsEditing(true);
          }}
          onRemove={remove}
        />
      </section>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="border border-line bg-sheet p-4 sm:p-6">
          <h2 className="label-type mb-3 text-xl">Details</h2>
          <dl className="space-y-3">
            <Detail label="Customer">
              {request.customerName}
              <br />
              <a className="text-courier underline" href={`mailto:${request.customerEmail}`}>
                {request.customerEmail}
              </a>
              {request.customerPhone && (
                <>
                  <br />
                  <a className="text-courier underline" href={`tel:${request.customerPhone}`}>
                    {request.customerPhone}
                  </a>
                </>
              )}
            </Detail>
            <Detail label="Order">{request.orderNumber}</Detail>
            <Detail label="Item">
              {request.itemName}
              <br />
              <span className="text-ink-soft">SKU {request.itemSku}</span>
            </Detail>
            <Detail label="Quantity">{request.quantity}</Detail>
            <Detail label="Reason">{REASON_LABELS[request.reason]}</Detail>
            {request.resolution && <Detail label="Resolution">{RESOLUTION_LABELS[request.resolution]}</Detail>}
            {request.refundAmount !== null && (
              <Detail label="Refund amount">{formatMoney(request.refundAmount)}</Detail>
            )}
            <Detail label="Raised">{formatDateTime(request.createdAt)}</Detail>
            <Detail label="Last changed">{formatDateTime(request.updatedAt)}</Detail>
          </dl>
        </section>
        <RequestNotes notes={request.notes} onAdd={addNote} />
      </div>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  );
}
