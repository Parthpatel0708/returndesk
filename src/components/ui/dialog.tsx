import * as RadixDialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

/** Radix moves focus into the dialog, keeps it there, and closes it on Escape. */
export function Dialog({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <RadixDialog.Root open onOpenChange={(open) => !open && onClose()}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 bg-ink/45" />
        <RadixDialog.Content className="fixed inset-x-4 top-1/2 mx-auto max-h-[calc(100dvh-2rem)] max-w-md -translate-y-1/2 overflow-y-auto rounded-2xl bg-sheet p-6 shadow-2xl">
          <RadixDialog.Title className="text-2xl">{title}</RadixDialog.Title>
          <RadixDialog.Description className="mt-1 mb-5 text-ink-soft">{description}</RadixDialog.Description>
          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
