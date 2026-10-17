interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}

// label et message d erreur toujours associes par id, jamais de
// placeholder utilise comme seul label, exigence accessibilite explicite
export function FormField({ id, label, error, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-text-slate">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-[#9F1D1D]">
          {error}
        </p>
      )}
    </div>
  );
}
