import type { ComponentPropsWithRef } from "react";

export type ContainerProps = ComponentPropsWithRef<"div">;

export function Container({ className, ...props }: ContainerProps) {
  const classes = [
    "mx-auto w-full max-w-content px-4 md:px-8 lg:px-16",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div {...props} className={classes} />;
}
