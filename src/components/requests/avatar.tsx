/** The customer's initials, to help the eye find a person in a long list. */
export function Avatar({ name }: { name: string }) {
  const words = name.split(/\s+/);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => word.charAt(0)).join("");
  return (
    <span
      aria-hidden
      className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-semibold text-brand uppercase"
    >
      {initials}
    </span>
  );
}
