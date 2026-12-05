import { InputHTMLAttributes, ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelIcon?: ReactNode;
  hint?: string;
  error?: string;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  showRequiredIndicator?: boolean;
}

export default function Input({
  label,
  labelIcon,
  hint,
  error,
  iconLeft,
  iconRight,
  showRequiredIndicator = true,
  className,
  id: externalId,
  ...props
}: InputProps) {
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium text-neutral-800">
          {labelIcon ? <span aria-hidden="true" className="text-neutral-400">{labelIcon}</span> : null}
          <span>
            {label}
            {props.required && showRequiredIndicator && (
              <span aria-hidden="true" className="ml-0.5 text-neutral-400">
                *
              </span>
            )}
          </span>
        </label>
      )}

      <div className="relative">
        {iconLeft && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
          >
            {iconLeft}
          </span>
        )}
        <input
          id={id}
          aria-describedby={[hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined}
          aria-invalid={error ? true : undefined}
          className={cn(
            "w-full rounded-xl border bg-white text-sm text-neutral-900 placeholder:text-gray-400",
            "px-3.5 py-2.5 transition-[border-color,box-shadow] duration-150",
            "focus:ring-2 focus:ring-offset-0 focus:outline-none",
            iconLeft ? "pl-9" : undefined,
            iconRight ? "pr-9" : undefined,
            error
              ? "border-red-300 focus:border-red-400 focus:ring-red-200"
              : "border-gray-200 focus:border-neutral-400 focus:ring-neutral-200",
            className,
          )}
          {...props}
        />
        {iconRight && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"
          >
            {iconRight}
          </span>
        )}
      </div>

      {hint && !error && (
        <p id={hintId} className="text-xs leading-relaxed text-gray-400">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs leading-relaxed text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
