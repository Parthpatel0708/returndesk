import * as RadixDialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

/**
 * Slides up from the bottom on phones and sits in the middle on wider screens.
 * Radix moves focus into the dialog, keeps it there, and closes it on Escape.
 */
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
        <RadixDialog.Content className="fixed inset-x-0 bottom-0 mx-auto max-h-[calc(100dvh-2rem)] max-w-md overflow-y-auto rounded-t-[20px] bg-sheet p-6 shadow-2xl motion-safe:animate-sheet-in sm:inset-y-0 sm:my-auto sm:h-fit sm:rounded-[20px]">
          <RadixDialog.Title className="text-2xl">{title}</RadixDialog.Title>
          <RadixDialog.Description className="mt-1 mb-5 text-ink-soft">{description}</RadixDialog.Description>
          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
