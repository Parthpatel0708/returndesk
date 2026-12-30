import type { RemixiconComponentType } from "@remixicon/react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: RemixiconComponentType;
  title: string;
  children?: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-brand text-ink">
        <Icon aria-hidden className="size-6" />
      </span>
      <h2 className="text-xl">{title}</h2>
      {children && <p className="mt-1 max-w-sm text-ink-soft">{children}</p>}
      <div className="mt-5">{action}</div>
    </div>
  );
}
