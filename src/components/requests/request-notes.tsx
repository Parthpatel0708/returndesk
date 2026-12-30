import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import { Field } from "@/components/ui/field";
import type { RequestError } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import type { Note } from "@/types/return-request";

export function RequestNotes({ notes, onAdd }: { notes: Note[]; onAdd: (body: string) => Promise<void> }) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<RequestError | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await onAdd(body);
      setBody("");
    } catch (refusal) {
      setError(refusal as RequestError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="border border-line bg-sheet p-4 sm:p-6">
      <h2 className="label-type mb-3 text-xl">Notes</h2>
      {notes.length === 0 ? (
        <p className="text-ink-soft">No notes yet.</p>
      ) : (
        <ol className="space-y-4">
          {notes.map((note) => (
            <li key={note.id} className="border-l-4 border-tape pl-3">
              <p className="wrap-anywhere whitespace-pre-wrap">{note.body}</p>
              <time dateTime={note.createdAt} className="text-sm text-ink-soft">
                {formatDateTime(note.createdAt)}
              </time>
            </li>
          ))}
        </ol>
      )}
      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-3">
        <Field label="Add a note" hint="Notes cannot be changed once added." errors={error?.details.fields?.body}>
          {(props) => <textarea {...props} rows={3} value={body} onChange={(event) => setBody(event.target.value)} />}
        </Field>
        {error && !error.details.fields && <ErrorMessage error={error} />}
        <Button type="submit" variant="secondary" disabled={isSaving}>
          {isSaving ? "Adding…" : "Add note"}
        </Button>
      </form>
    </section>
  );
}
