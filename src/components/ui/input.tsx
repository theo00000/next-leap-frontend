import type { ComponentProps } from "react";
import { FormField, fieldControlClassName, useFormField, type FieldTextProps } from "./form-field";

export type InputProps = Omit<ComponentProps<"input">, "children"> & FieldTextProps;

export function Input({ className, error, hint, label, ...props }: InputProps) {
  const field = useFormField(props, hint, error);

  return (
    <FormField field={field} label={label}>
      <input
        {...props}
        {...field.controlProps}
        className={`${fieldControlClassName} ${className ?? ""}`}
      />
    </FormField>
  );
}
