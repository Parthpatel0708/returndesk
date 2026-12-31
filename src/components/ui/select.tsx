import * as RadixSelect from "@radix-ui/react-select";
import { RiArrowDownSLine, RiCheckLine } from "@remixicon/react";
import type { ComponentProps } from "react";
import { CONTROL } from "./field";

/**
 * A dropdown drawn by the app, so it looks the same on phones as on a computer.
 * Radix handles the keyboard, focus and screen readers.
 */
export function Select({
  value,
  options,
  placeholder,
  onChange,
  className = CONTROL,
  ...trigger
}: {
  /** An empty value shows the placeholder. */
  value: string;
  options: Record<string, string>;
  placeholder?: string;
  onChange: (value: string) => void;
} & Pick<ComponentProps<"button">, "id" | "className" | "aria-label" | "aria-invalid" | "aria-describedby">) {
  return (
    <RadixSelect.Root value={value} onValueChange={onChange}>
      <RadixSelect.Trigger
        {...trigger}
        className={`${className} flex cursor-pointer items-center justify-between gap-2 text-left`}
      >
        <span className="truncate">
          <RadixSelect.Value placeholder={placeholder} />
        </span>
        <RadixSelect.Icon>
          <RiArrowDownSLine aria-hidden className="size-5" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className="z-10 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-xl border border-line bg-sheet shadow-xl"
        >
          <RadixSelect.Viewport className="p-1.5">
            {Object.entries(options).map(([option, text]) => (
              <RadixSelect.Item
                key={option}
                value={option}
                className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-lg px-3 outline-none data-highlighted:bg-canvas data-[state=checked]:bg-brand-tint data-[state=checked]:font-semibold"
              >
                <RadixSelect.ItemText>{text}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator>
                  <RiCheckLine aria-hidden className="size-4.5" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
