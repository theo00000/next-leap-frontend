import { useId, type AriaAttributes, type ReactNode } from "react";

export type FieldTextProps = {
  label: string;
  hint?: string;
  error?: string;
};

type FieldControlProps = Pick<AriaAttributes, "aria-describedby" | "aria-invalid"> & {
  id?: string;
};

export const fieldControlClassName = [
  "min-h-12 w-full min-w-0 rounded-control border border-control-border bg-surface px-3 py-2",
  "text-base text-foreground placeholder:text-muted-foreground",
  "focus:inset-ring-2 focus:inset-ring-primary aria-invalid:border-danger",
  "disabled:cursor-not-allowed disabled:opacity-60",
].join(" ");

export function useFormField(control: FieldControlProps, hint?: string, error?: string) {
  const generatedId = useId();
  const id = control.id ?? generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const description = [control["aria-describedby"], hintId, errorId].filter(Boolean).join(" ");

  return {
    controlProps: {
      id,
      "aria-describedby": description || undefined,
      "aria-invalid": error ? true : control["aria-invalid"],
    },
    hint,
    hintId,
    error,
    errorId,
  };
}

type FormFieldProps = {
  children: ReactNode;
  field: ReturnType<typeof useFormField>;
  inline?: boolean;
  label: string;
};

export function FormField({ children, field, inline, label }: FormFieldProps) {
  const { controlProps, hint, hintId, error, errorId } = field;

  return (
    <div className="grid min-w-0 gap-2">
      {inline ? (
        <label
          htmlFor={controlProps.id}
          className="flex min-h-12 w-fit min-w-12 cursor-pointer items-center gap-3 text-sm font-semibold has-disabled:cursor-not-allowed has-disabled:text-muted-foreground"
        >
          {children}
          <span>{label}</span>
        </label>
      ) : (
        <>
          <label htmlFor={controlProps.id} className="text-sm font-semibold">
            {label}
          </label>
          {children}
        </>
      )}
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-start gap-2 text-sm text-foreground">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-current text-xs leading-none font-bold text-danger"
          >
            !
          </span>
          {error}
        </p>
      )}
    </div>
  );
}
