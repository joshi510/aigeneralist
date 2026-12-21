import { forwardRef } from 'react';

const FormInput = forwardRef(function FormInput(
  { label, error, hint, id, className = '', as = 'input', children, ...props },
  ref
) {
  const inputId = id || props.name;
  const Component = as;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <Component
        ref={ref}
        id={inputId}
        className={`input-field ${error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15' : ''} ${className}`}
        {...props}
      >
        {children}
      </Component>
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
});

export default FormInput;
