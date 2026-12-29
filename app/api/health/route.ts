import { getSql } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    await getSql().query('select 1')
    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database unreachable'
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}
