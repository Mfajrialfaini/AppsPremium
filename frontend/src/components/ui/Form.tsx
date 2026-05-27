import React from 'react';
import { useFormContext, Controller, FieldValues, Path } from 'react-hook-form';

export interface FormFieldProps<T extends FieldValues> {
  name: Path<T>;
  label?: string;
  helperText?: string;
  render: (props: { field: any; error?: string }) => React.ReactElement;
}

export function FormField<T extends FieldValues>({
  name,
  label,
  helperText,
  render,
}: FormFieldProps<T>) {
  const { control } = useFormContext<T>();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => {
        const errorText = error?.message;

        return render({
          field,
          error: errorText,
        });
      }}
    />
  );
}

// Wrapper form
export interface FormProps<T extends FieldValues> extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  form: any; // UseFormReturn<T>
  onSubmit: (data: T) => void;
}

export function Form<T extends FieldValues>({ form, onSubmit, children, className, ...props }: FormProps<T>) {
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className={className} {...props}>
      {children}
    </form>
  );
}
