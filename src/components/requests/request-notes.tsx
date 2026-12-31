import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Field } from "@/components/ui/field";
import type { RequestError } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import type { Note } from "@/types/return-request";

export function RequestNotes({
  notes,
  draft,
  onDraftChange,
  onAdd,
}: {
  notes: Note[];
  /** Held by the page, so a half-written note is still there after editing the details. */
  draft: string;
  onDraftChange: (draft: string) => void;
  onAdd: (body: string) => Promise<void>;
}) {
  const [error, setError] = useState<RequestError | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await onAdd(draft);
      onDraftChange("");
    } catch (refusal) {
      setError(refusal as RequestError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-sheet p-5 sm:p-6">
      <h2 className="mb-4 text-xl">Notes</h2>
      {notes.length === 0 ? (
        <p className="text-ink-soft">No notes yet.</p>
      ) : (
        <ol className="ml-1.5 space-y-5 border-l-2 border-line">
          {notes.map((note) => (
            <li key={note.id} className="relative pl-5">
              <span aria-hidden className="absolute top-1.5 -left-1.75 size-3 rounded-full border-2 border-sheet bg-brand" />
              <p className="wrap-anywhere whitespace-pre-wrap">{note.body}</p>
              <time dateTime={note.createdAt} className="text-sm text-ink-soft">
                {formatDateTime(note.createdAt)}
              </time>
            </li>
          ))}
        </ol>
      )}
      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-3 border-t border-line pt-5">
        <Field label="Add a note" hint="Notes cannot be changed once added." errors={error?.details.fields?.body}>
          {(props) => <textarea {...props} rows={3} value={draft} onChange={(event) => onDraftChange(event.target.value)} />}
        </Field>
        {error && !error.details.fields && <ErrorMessage error={error} />}
        <Button type="submit" variant="secondary" disabled={isSaving}>
          {isSaving ? "Adding…" : "Add note"}
        </Button>
      </form>
    </section>
  );
}
