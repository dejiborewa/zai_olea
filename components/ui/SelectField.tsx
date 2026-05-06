'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
  label: string
  error?: string
  placeholder?: string
  options: string[]
  value?: string
  disabled?: boolean
  onChange?: (value: string) => void
  onBlur?: () => void
  name?: string
}

export default function SelectField({
  label,
  error,
  placeholder,
  options,
  value = '',
  disabled = false,
  onChange,
  onBlur,
}: Props) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch('')
        onBlur?.()
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onBlur])

  useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  // Reset search when dropdown closes
  useEffect(() => {
    if (!open) setSearch('')
  }, [open])

  const filtered = search
    ? options.filter((o) => o.toLowerCase().includes(search.toLowerCase()))
    : options

  const display = value || null

  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] tracking-[0.2em] uppercase text-muted">
        {label}
      </label>

      <div ref={ref} className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setOpen((v) => !v)}
          className={`w-full flex items-center justify-between border px-4 py-2.5 text-sm text-left transition-colors focus:outline-none ${
            disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
          } ${
            error ? 'border-red-400' : open ? 'border-foreground' : 'border-border hover:border-foreground/50'
          }`}
        >
          <span className={display ? 'text-foreground' : 'text-muted'}>
            {display ?? (placeholder || `Select ${label.toLowerCase()}`)}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`text-muted flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {open && (
          <div className="absolute left-0 top-full z-50 w-full border border-t-0 border-border bg-background flex flex-col max-h-60 overflow-hidden">
            <div className="border-b border-border px-4 py-2 flex-shrink-0">
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}…`}
                className="w-full bg-transparent text-xs focus:outline-none placeholder:text-muted"
              />
            </div>
            <ul className="overflow-y-auto flex-1">
              {filtered.length === 0 && (
                <li className="px-4 py-3 text-xs text-muted">No results</li>
              )}
              {filtered.map((opt) => (
                <li key={opt}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange?.(opt)
                      setOpen(false)
                      setSearch('')
                      onBlur?.()
                    }}
                    className={`w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-secondary ${
                      opt === value ? 'bg-secondary/60' : ''
                    }`}
                  >
                    {opt}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
