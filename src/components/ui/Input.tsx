import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightElement,
      id,
      className = "",
      required,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className="w-full space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-ink"
          >
            {label}
            {required ? (
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
        ) : null}
        <div className="relative flex items-center">
          {leftIcon ? (
            <span className="pointer-events-none absolute left-3.5 text-secondary">
              {leftIcon}
            </span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? errorId : hint ? hintId : undefined
            }
            className={[
              "h-11 w-full rounded-xl border bg-surface px-3.5 text-sm text-ink transition-colors duration-150",
              "placeholder:text-secondary/70",
              "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
              "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-secondary",
              error ? "border-error focus:border-error focus:ring-error/20" : "border-border",
              leftIcon ? "pl-10" : "",
              rightElement ? "pr-11" : "",
              className,
            ]
              .filter(Boolean)
              .join(" ")}
            {...rest}
          />
          {rightElement ? (
            <div className="absolute right-2.5 flex items-center">
              {rightElement}
            </div>
          ) : null}
        </div>
        {error ? (
          <p id={errorId} className="text-xs font-medium text-error" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-secondary">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
