'use client'

import { InputHTMLAttributes, useState } from 'react'
import { z } from 'zod'

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { label: 'One uppercase letter',  test: (v: string) => /[A-Z]/.test(v) },
  { label: 'One lowercase letter',  test: (v: string) => /[a-z]/.test(v) },
  { label: 'One number',            test: (v: string) => /[0-9]/.test(v) },
  { label: 'One special character', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
]

/** Rules for choosing a new password, at signup or after a reset */
export const newPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Must contain an uppercase letter')
  .regex(/[a-z]/, 'Must contain a lowercase letter')
  .regex(/[0-9]/, 'Must contain a number')
  .regex(/[^A-Za-z0-9]/, 'Must contain a special character')

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  children?: React.ReactNode
}

export function PasswordField({ label, error, children, ...props }: FieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] tracking-[0.2em] uppercase text-muted">
        {label}
      </label>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          className={`w-full border bg-transparent px-4 py-2.5 pr-10 text-sm focus:outline-none transition-colors ${
            error ? 'border-red-400' : 'border-border focus:border-foreground'
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
              <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          )}
        </button>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      {children}
    </div>
  )
}

export function PasswordStrength({ value, confirmValue }: { value: string; confirmValue: string }) {
  const allRules = [
    ...PASSWORD_RULES,
    { label: 'Passwords match', test: (v: string) => v.length > 0 && v === confirmValue },
  ]
  const passed = allRules.filter((r) => r.test(value)).length

  return (
    <div className="mt-2.5 flex flex-col gap-2.5 animate-fade-up">
      {/* Strength bar */}
      <div className="flex gap-1">
        {allRules.map((_, i) => (
          <div
            key={i}
            className="h-[2px] flex-1 rounded-full"
            style={{
              backgroundColor: i < passed ? 'var(--tertiary)' : 'var(--border)',
              transition: 'background-color 0.3s ease',
              transitionDelay: `${i * 40}ms`,
            }}
          />
        ))}
      </div>

      {/* Checklist */}
      <ul className="flex flex-col gap-1.5">
        {allRules.map(({ label, test }) => {
          const ok = test(value)
          return (
            <li
              key={label}
              className="flex items-center gap-2"
              style={{
                color: ok ? 'var(--tertiary)' : 'var(--muted)',
                transition: 'color 0.2s ease',
              }}
            >
              <span
                className="flex-shrink-0"
                style={{
                  opacity: ok ? 1 : 0.5,
                  transition: 'opacity 0.2s ease',
                }}
              >
                {ok ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                )}
              </span>
              <span className="text-[10px] tracking-[0.15em] uppercase">{label}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
