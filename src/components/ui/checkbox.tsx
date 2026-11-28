import type { ComponentProps } from "react";
import { FormField, useFormField, type FieldTextProps } from "./form-field";

export type CheckboxProps = Omit<ComponentProps<"input">, "children" | "type"> & FieldTextProps;

export function Checkbox({ className, error, hint, label, ...props }: CheckboxProps) {
  const field = useFormField(props, hint, error);

  return (
    <FormField field={field} inline label={label}>
      <input
        {...props}
        {...field.controlProps}
        className={`size-5 shrink-0 cursor-pointer accent-secondary aria-invalid:ring-1 aria-invalid:ring-danger disabled:cursor-not-allowed ${className ?? ""}`}
        type="checkbox"
      />
    </FormField>
  );
}
