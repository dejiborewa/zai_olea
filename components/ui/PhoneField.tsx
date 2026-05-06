'use client'

import { useEffect, useRef, useState } from 'react'

export type Country = {
  name: string
  code: string   // ISO 3166-1 alpha-2
  dial: string   // without leading +
  flag: string   // emoji
}

export const COUNTRIES: Country[] = [
  { name: 'Nigeria',              code: 'NG', dial: '234',  flag: '🇳🇬' },
  { name: 'Ghana',                code: 'GH', dial: '233',  flag: '🇬🇭' },
  { name: 'Kenya',                code: 'KE', dial: '254',  flag: '🇰🇪' },
  { name: 'South Africa',         code: 'ZA', dial: '27',   flag: '🇿🇦' },
  { name: 'Uganda',               code: 'UG', dial: '256',  flag: '🇺🇬' },
  { name: 'Tanzania',             code: 'TZ', dial: '255',  flag: '🇹🇿' },
  { name: 'Ethiopia',             code: 'ET', dial: '251',  flag: '🇪🇹' },
  { name: 'Cameroon',             code: 'CM', dial: '237',  flag: '🇨🇲' },
  { name: 'Côte d\'Ivoire',       code: 'CI', dial: '225',  flag: '🇨🇮' },
  { name: 'Senegal',              code: 'SN', dial: '221',  flag: '🇸🇳' },
  { name: 'Rwanda',               code: 'RW', dial: '250',  flag: '🇷🇼' },
  { name: 'Zambia',               code: 'ZM', dial: '260',  flag: '🇿🇲' },
  { name: 'Zimbabwe',             code: 'ZW', dial: '263',  flag: '🇿🇼' },
  { name: 'Angola',               code: 'AO', dial: '244',  flag: '🇦🇴' },
  { name: 'Mozambique',           code: 'MZ', dial: '258',  flag: '🇲🇿' },
  { name: 'United Kingdom',       code: 'GB', dial: '44',   flag: '🇬🇧' },
  { name: 'United States',        code: 'US', dial: '1',    flag: '🇺🇸' },
  { name: 'Canada',               code: 'CA', dial: '1',    flag: '🇨🇦' },
  { name: 'France',               code: 'FR', dial: '33',   flag: '🇫🇷' },
  { name: 'Germany',              code: 'DE', dial: '49',   flag: '🇩🇪' },
  { name: 'Italy',                code: 'IT', dial: '39',   flag: '🇮🇹' },
  { name: 'Portugal',             code: 'PT', dial: '351',  flag: '🇵🇹' },
  { name: 'Netherlands',          code: 'NL', dial: '31',   flag: '🇳🇱' },
  { name: 'Sweden',               code: 'SE', dial: '46',   flag: '🇸🇪' },
  { name: 'United Arab Emirates', code: 'AE', dial: '971',  flag: '🇦🇪' },
  { name: 'Saudi Arabia',         code: 'SA', dial: '966',  flag: '🇸🇦' },
  { name: 'India',                code: 'IN', dial: '91',   flag: '🇮🇳' },
  { name: 'China',                code: 'CN', dial: '86',   flag: '🇨🇳' },
  { name: 'Brazil',               code: 'BR', dial: '55',   flag: '🇧🇷' },
]

type Props = {
  label?: string
  error?: string
  valid?: boolean
  value?: string
  onChange?: (value: string) => void
  onBlur?: () => void
}

function parseValue(raw: string): { dial: string; local: string } {
  // Expects format "+234 0812345678" or similar
  const match = raw.match(/^\+(\d+)\s(.*)$/)
  if (match) return { dial: match[1], local: match[2] }
  return { dial: '234', local: raw }
}

export default function PhoneField({ label = 'Phone', error, valid, value = '', onChange, onBlur }: Props) {
  const parsed = parseValue(value)
  const defaultCountry = COUNTRIES.find((c) => c.dial === parsed.dial) ?? COUNTRIES[0]

  const [country, setCountry] = useState<Country>(defaultCountry)
  const [localNumber, setLocalNumber] = useState(parsed.local)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  // Sync internal state → parent
  useEffect(() => {
    onChange?.(`+${country.dial} ${localNumber}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country, localNumber])

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Focus search when dropdown opens
  useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  const filtered = search
    ? COUNTRIES.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.dial.includes(search.replace('+', ''))
      )
    : COUNTRIES

  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] tracking-[0.2em] uppercase text-muted">{label}</label>

      <div className={`flex border transition-colors ${error ? 'border-red-400' : 'border-border focus-within:border-foreground'}`}>
        {/* Country selector */}
        <div ref={dropdownRef} className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-2.5 h-full border-r border-border text-sm hover:bg-secondary/50 transition-colors select-none"
            aria-label="Select country code"
          >
            <span className="text-base leading-none">{country.flag}</span>
            <span className="text-muted text-xs">+{country.dial}</span>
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
              className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {open && (
            <div className="absolute left-0 top-full z-50 mt-1 w-64 border border-border bg-background">
              {/* Search */}
              <div className="border-b border-border px-3 py-2">
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search country…"
                  className="w-full bg-transparent text-xs focus:outline-none placeholder:text-muted"
                />
              </div>

              {/* Country list */}
              <ul className="max-h-56 overflow-y-auto">
                {filtered.length === 0 && (
                  <li className="px-4 py-3 text-xs text-muted">No results</li>
                )}
                {filtered.map((c) => (
                  <li key={c.code}>
                    <button
                      type="button"
                      onClick={() => {
                        setCountry(c)
                        setOpen(false)
                        setSearch('')
                      }}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs hover:bg-secondary/60 transition-colors ${
                        c.code === country.code ? 'bg-secondary/40 font-medium' : ''
                      }`}
                    >
                      <span className="text-base leading-none">{c.flag}</span>
                      <span className="flex-1 truncate">{c.name}</span>
                      <span className="text-muted">+{c.dial}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Number input */}
        <div className="relative flex-1 min-w-0">
          <input
            type="tel"
            inputMode="numeric"
            value={localNumber}
            onChange={(e) => setLocalNumber(e.target.value)}
            onBlur={onBlur}
            placeholder="080 0000 0000"
            className="w-full bg-transparent px-4 py-2.5 pr-8 text-sm focus:outline-none"
          />
          {valid && !error && (
            <span
              className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-tertiary transition-opacity duration-200"
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
