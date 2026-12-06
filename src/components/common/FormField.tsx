import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

interface FormFieldProps {
  id: string
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: ReactNode
  className?: string
}

export function FormField({
  id,
  label,
  required = false,
  error,
  hint,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label
        htmlFor={id}
        className="block text-xs font-semibold tracking-wide text-slate-200 sm:text-sm"
      >
        {label}
        {required ? <span className="ml-1 text-orange-400">*</span> : null}
      </label>

      {children}

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export const INPUT_BASE_CLASS =
  'w-full rounded-xl border border-white/12 bg-[#060B18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 transition focus:border-orange-500/70 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60'

export const INPUT_ERROR_CLASS = 'border-rose-500/70 focus:border-rose-400'
