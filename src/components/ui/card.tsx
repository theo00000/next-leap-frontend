import type { ComponentPropsWithRef } from "react";

export type CardProps = ComponentPropsWithRef<"div">;

export function Card({ className, ...props }: CardProps) {
  const classes = [
    "rounded-card border border-border bg-surface p-4 text-foreground",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div {...props} className={classes} />;
}
