"use client";

import { RiArrowLeftLine, RiMailLine, RiPhoneLine, type RemixiconComponentType } from "@remixicon/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { REASON_LABELS, RESOLUTION_LABELS, STATUS_LABELS } from "@/constants/return-request";
import { useApi } from "@/hooks/use-api";
import { useListAddress } from "@/hooks/use-list-address";
import { apiFetch, requestPath, RequestError } from "@/lib/api-client";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { Note, RequestWithNotes } from "@/types/return-request";
import { Avatar } from "./avatar";
import { LifecycleTrack } from "./lifecycle-track";
import { NextStep } from "./next-step";
import { RequestActions, type Transition } from "./request-actions";
import { RequestForm } from "./request-form";
import { RequestNotes } from "./request-notes";
import { StatusBadge } from "./status-badge";
import { WaitingTime } from "./waiting-time";

type RequestResponse = { data: RequestWithNotes };

export function RequestDetail({ reference }: { reference: string }) {
  const router = useRouter();
  const listAddress = useListAddress();
  const {
    data,
    error: loadError,
    isLoading,
    reload,
    setData,
  } = useApi<RequestResponse>(requestPath(reference));
  const [actionError, setActionError] = useState<RequestError | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");

  if (loadError && !isLoading) {
    return (
      <div className="page py-7">
        <ErrorMessage error={loadError}>
          {loadError.status !== 404 && (
            <Button variant="secondary" onClick={reload}>
              Try again
            </Button>
          )}
          <ButtonLink variant="secondary" href={listAddress}>
            See all requests
          </ButtonLink>
        </ErrorMessage>
      </div>
    );
  }
  if (!data) return <RequestDetailSkeleton />;
  const request = data.data;
  const isClosed = request.status === "rejected" || request.status === "completed";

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
      toast.success(`${request.reference} is now ${STATUS_LABELS[body.to]}`);
    });

  const remove = () =>
    act(async () => {
      await apiFetch<void>(requestPath(reference), { method: "DELETE" });
      toast.success(`${request.reference} taken off the desk`);
      router.push(listAddress);
    });

  async function saveDetails(details: Record<string, unknown>) {
    setData(await apiFetch<RequestResponse>(requestPath(reference), { method: "PATCH", body: details }));
    setIsEditing(false);
    toast.success("Changes saved");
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
      <div className="page max-w-3xl py-8">
        <h1 className="mb-6 text-3xl">Edit {request.reference}</h1>
        <RequestForm
          initial={request}
          submitLabel="Save changes"
          onSubmit={saveDetails}
          onCancel={() => {
            setIsEditing(false);
            reload();
          }}
        />
      </div>
    );
  }

  return (
    <div className="page space-y-5 py-7">
      <Link
        href={listAddress}
        className="inline-flex min-h-8 items-center gap-1.5 rounded font-medium text-ink-soft hover:text-ink"
      >
        <RiArrowLeftLine aria-hidden className="size-4.5" />
        All requests
      </Link>
      <section className="space-y-6 rounded-2xl border border-line bg-sheet p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 className="text-4xl tabular-nums">{request.reference}</h1>
              <StatusBadge status={request.status} />
            </div>
            <p className="mt-1 flex flex-wrap gap-x-4 text-ink-soft">
              Raised {formatDateTime(request.createdAt)}
              {!isClosed && (
                <span>
                  Waiting: <WaitingTime request={request} />
                </span>
              )}
            </p>
          </div>
          {/* The key closes an open dialog once the status has changed. */}
          <RequestActions
            key={request.status}
            request={request}
            isBusy={isBusy}
            error={actionError}
            onClearError={() => setActionError(null)}
            onTransition={transition}
            onEdit={() => {
              setActionError(null);
              setIsEditing(true);
            }}
            onRemove={remove}
          />
        </div>
        <LifecycleTrack status={request.status} />
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-sheet p-5 sm:p-6">
            <h2 className="text-xl wrap-anywhere">{request.itemName}</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Detail label="Reason">{REASON_LABELS[request.reason]}</Detail>
              <Detail label="Quantity">{request.quantity}</Detail>
              <Detail label="Order">{request.orderNumber}</Detail>
              <Detail label="SKU">{request.itemSku}</Detail>
              {request.resolution && (
                <Detail label="Resolution">{RESOLUTION_LABELS[request.resolution]}</Detail>
              )}
              {request.refundAmount !== null && (
                <Detail label="Refund amount">{formatMoney(request.refundAmount)}</Detail>
              )}
              <Detail label="Last changed">{formatDateTime(request.updatedAt)}</Detail>
            </dl>
          </section>
          <RequestNotes
            notes={request.notes}
            draft={noteDraft}
            onDraftChange={setNoteDraft}
            onAdd={addNote}
          />
        </div>
        <div className="space-y-5 max-lg:order-first">
          <NextStep request={request} />
          <section className="rounded-2xl border border-line bg-sheet p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <Avatar name={request.customerName} />
              <h2 className="text-xl wrap-anywhere">{request.customerName}</h2>
            </div>
            <ul className="mt-3">
              <ContactLink icon={RiMailLine} href={`mailto:${request.customerEmail}`}>
                {request.customerEmail}
              </ContactLink>
              {request.customerPhone && (
                <ContactLink icon={RiPhoneLine} href={`tel:${request.customerPhone}`}>
                  {request.customerPhone}
                </ContactLink>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="font-medium wrap-anywhere tabular-nums">{children}</dd>
    </div>
  );
}

function ContactLink({
  icon: Icon,
  href,
  children,
}: {
  icon: RemixiconComponentType;
  href: string;
  children: ReactNode;
}) {
  return (
    <li>
      <a href={href} className="flex min-h-10 items-center gap-2.5 rounded text-link hover:underline">
        <Icon aria-hidden className="size-4.5 shrink-0" />
        <span className="wrap-anywhere">{children}</span>
      </a>
    </li>
  );
}

function RequestDetailSkeleton() {
  return (
    <div className="page py-7">
      <div role="status" className="space-y-6 rounded-2xl border border-line bg-sheet p-6">
        <span className="sr-only">Loading request</span>
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    </div>
  );
}
