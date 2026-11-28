import type { ComponentProps } from "react";
import { FormField, fieldControlClassName, useFormField, type FieldTextProps } from "./form-field";

export type TextareaProps = Omit<ComponentProps<"textarea">, "children"> & FieldTextProps;

export function Textarea({ className, error, hint, label, rows = 4, ...props }: TextareaProps) {
  const field = useFormField(props, hint, error);

  return (
    <FormField field={field} label={label}>
      <textarea
        {...props}
        {...field.controlProps}
        className={`${fieldControlClassName} resize-y ${className ?? ""}`}
        rows={rows}
      />
    </FormField>
  );
}
