import Link from "next/link";
import type { ComponentPropsWithRef } from "react";

const buttonVariants = {
  primary:
    "rounded-primary border-transparent bg-primary text-on-primary shadow-tactile not-disabled:hover:bg-primary/90",
  secondary:
    "rounded-control border-secondary bg-surface text-secondary shadow-tactile-secondary not-disabled:hover:bg-secondary/5",
};

type ButtonStyleProps = {
  variant?: keyof typeof buttonVariants;
};

export type ButtonProps = ComponentPropsWithRef<"button"> &
  ButtonStyleProps & {
    loading?: boolean;
  };

export type ButtonLinkProps = ComponentPropsWithRef<typeof Link> &
  ButtonStyleProps;

export function buttonClassName(
  variant: keyof typeof buttonVariants,
  className?: string,
) {
  return [
    "relative inline-flex min-h-12 items-center justify-center gap-2 border-2 px-6 py-2 text-center font-sans text-base font-bold",
    "motion-safe:transition-[background-color,box-shadow,translate] motion-safe:duration-150 not-disabled:active:shadow-none motion-safe:not-disabled:active:translate-y-0.5",
    "disabled:cursor-not-allowed disabled:border-control-border disabled:bg-surface-hero disabled:text-muted-foreground disabled:shadow-none",
    buttonVariants[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  type = "button",
  disabled,
  loading = false,
  children,
  className,
  "aria-busy": ariaBusy,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || ariaBusy}
      className={buttonClassName(variant, className)}
    >
      {children}
      {loading && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-e-1 top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin"
        />
      )}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ButtonLinkProps) {
  return <Link {...props} className={buttonClassName(variant, className)} />;
}
