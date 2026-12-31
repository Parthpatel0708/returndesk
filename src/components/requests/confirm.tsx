import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/ui/error-message";
import type { RequestError } from "@/lib/api-client";

/** The two buttons at the foot of a dialog that asks before doing something final. */
export function Confirm({
  label,
  cancelLabel = "Cancel",
  variant = "danger",
  isBusy = false,
  error = null,
  onConfirm,
  onCancel,
}: {
  label: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  isBusy?: boolean;
  error?: RequestError | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-5">
      {error && <ErrorMessage error={error} />}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" disabled={isBusy} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={variant} disabled={isBusy} onClick={onConfirm}>
          {label}
        </Button>
      </div>
    </div>
  );
}
