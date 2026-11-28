import type { ComponentPropsWithRef } from "react";

const badgeVariants = {
  neutral: "bg-surface-hero text-muted-foreground",
  competition: "bg-competition text-on-competition",
  scholarship: "bg-scholarship text-on-scholarship",
  upskilling: "bg-upskilling text-on-upskilling",
  deadline: "bg-danger text-on-danger",
  closed: "bg-muted-foreground text-on-secondary",
};

export type BadgeProps = ComponentPropsWithRef<"span"> & {
  variant?: keyof typeof badgeVariants;
};

export function Badge({
  variant = "neutral",
  className,
  ...props
}: BadgeProps) {
  const classes = [
    "inline-flex items-center gap-1 rounded-full px-3 py-1 font-sans text-xs font-semibold",
    badgeVariants[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <span {...props} className={classes} />;
}
