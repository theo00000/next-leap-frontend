import type { ComponentProps } from "react";
import { FormField, fieldControlClassName, useFormField, type FieldTextProps } from "./form-field";

export type SelectProps = ComponentProps<"select"> & FieldTextProps;

export function Select({ children, className, error, hint, label, ...props }: SelectProps) {
  const field = useFormField(props, hint, error);

  return (
    <FormField field={field} label={label}>
      <select
        {...props}
        {...field.controlProps}
        className={`${fieldControlClassName} ${className ?? ""}`}
      >
        {children}
      </select>
    </FormField>
  );
}
