import { useId, type ReactNode } from "react";

export const CONTROL =
  "min-h-11 w-full rounded border border-ink-soft bg-sheet px-3 py-2 aria-invalid:border-2 aria-invalid:border-danger";

type ControlProps = { id: string; className: string; "aria-invalid"?: true; "aria-describedby"?: string };

/** A label, its control and the messages for it, tied together for screen readers. */
export function Field({
  label,
  hint,
  errors,
  children,
}: {
  label: string;
  hint?: string;
  errors?: string[];
  children: (props: ControlProps) => ReactNode;
}) {
  const id = useId();
  const message = errors?.join(" ") ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      {children({
        id,
        className: CONTROL,
        "aria-invalid": errors ? true : undefined,
        "aria-describedby": message ? `${id}-message` : undefined,
      })}
      {message && (
        <p id={`${id}-message`} className={`mt-1 text-sm ${errors ? "font-medium text-danger" : "text-ink-soft"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
