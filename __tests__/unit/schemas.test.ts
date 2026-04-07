import { describe, it, expect } from 'vitest'
import { z } from 'zod'

// --- Login schema (mirrors app/(auth)/login/page.tsx) ---
const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

// --- Signup schema (mirrors app/(auth)/signup/page.tsx) ---
const signupSchema = z
  .object({
    email: z.string().email('Valid email is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

// --- Checkout schema (mirrors app/checkout/page.tsx) ---
const checkoutSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
})

describe('loginSchema', () => {
  it('accepts valid credentials', () => {
    expect(loginSchema.safeParse({ email: 'user@example.com', password: 'secret123' }).success).toBe(true)
  })

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'secret123' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.email).toContain('Valid email is required')
    }
  })

  it('rejects password shorter than 6 characters', () => {
    const result = loginSchema.safeParse({ email: 'user@example.com', password: 'abc' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password).toContain('Password must be at least 6 characters')
    }
  })

  it('rejects empty email', () => {
    const result = loginSchema.safeParse({ email: '', password: 'secret123' })
    expect(result.success).toBe(false)
  })
})

describe('signupSchema', () => {
  const valid = { email: 'user@example.com', password: 'secret123', confirmPassword: 'secret123' }

  it('accepts matching passwords', () => {
    expect(signupSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects mismatched passwords', () => {
    const result = signupSchema.safeParse({ ...valid, confirmPassword: 'different' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.confirmPassword).toContain('Passwords do not match')
    }
  })

  it('rejects invalid email', () => {
    const result = signupSchema.safeParse({ ...valid, email: 'bad' })
    expect(result.success).toBe(false)
  })

  it('rejects short password', () => {
    const result = signupSchema.safeParse({ ...valid, password: 'abc', confirmPassword: 'abc' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password).toContain('Password must be at least 6 characters')
    }
  })
})

describe('checkoutSchema', () => {
  const valid = {
    full_name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '08012345678',
    address: '123 Main Street',
    city: 'Lagos',
    state: 'Lagos',
  }

  it('accepts all valid fields', () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects full_name shorter than 2 characters', () => {
    const result = checkoutSchema.safeParse({ ...valid, full_name: 'J' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const result = checkoutSchema.safeParse({ ...valid, email: 'bad' })
    expect(result.success).toBe(false)
  })

  it('rejects phone shorter than 10 characters', () => {
    const result = checkoutSchema.safeParse({ ...valid, phone: '0801234' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.phone).toContain('Valid phone number is required')
    }
  })

  it('rejects short address', () => {
    const result = checkoutSchema.safeParse({ ...valid, address: 'hi' })
    expect(result.success).toBe(false)
  })

  it('rejects short city', () => {
    const result = checkoutSchema.safeParse({ ...valid, city: 'L' })
    expect(result.success).toBe(false)
  })

  it('rejects short state', () => {
    const result = checkoutSchema.safeParse({ ...valid, state: 'L' })
    expect(result.success).toBe(false)
  })
})
