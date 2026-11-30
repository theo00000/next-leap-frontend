import type { ComponentPropsWithRef } from "react";

export type ChipProps = Omit<
  ComponentPropsWithRef<"button">,
  "aria-pressed" | "type"
> & {
  pressed?: boolean;
};

export function Chip({ pressed = false, className, ...props }: ChipProps) {
  const classes = [
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border px-4 py-2 text-center font-sans text-sm font-semibold",
    "disabled:cursor-not-allowed disabled:opacity-70",
    pressed
      ? "border-foreground bg-foreground text-on-secondary not-disabled:hover:bg-foreground/90"
      : "border-control-border bg-surface text-foreground not-disabled:hover:bg-surface-hero",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      {...props}
      type="button"
      aria-pressed={pressed}
      className={classes}
    />
  );
}
