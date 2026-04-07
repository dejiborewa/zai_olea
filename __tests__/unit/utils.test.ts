import { describe, it, expect } from 'vitest'
import { formatPrice, cn } from '@/lib/utils'

describe('formatPrice', () => {
  it('formats amount as NGN currency', () => {
    const result = formatPrice(5000)
    expect(result).toContain('5,000')
    expect(result).toMatch(/NGN|₦/)
  })

  it('formats zero correctly', () => {
    const result = formatPrice(0)
    expect(result).toContain('0')
  })

  it('formats large amounts with thousands separator', () => {
    const result = formatPrice(100000)
    expect(result).toContain('100,000')
  })
})

describe('cn', () => {
  it('joins class names with a space', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('filters out falsy values', () => {
    expect(cn('foo', undefined, false, null, 'bar')).toBe('foo bar')
  })

  it('returns empty string when all values are falsy', () => {
    expect(cn(undefined, false, null)).toBe('')
  })

  it('returns single class unchanged', () => {
    expect(cn('only')).toBe('only')
  })
})
