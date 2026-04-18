import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { createHash } from 'crypto'

export async function POST(req: NextRequest) {
  try {
    const { slug } = await req.json()

    const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown'
    const ipHash = createHash('sha256').update(ip).digest('hex').slice(0, 16)
    const userAgent = req.headers.get('user-agent') ?? ''

    await supabaseAdmin.from('page_views').insert({
      product_slug: slug,
      ip_hash: ipHash,
      user_agent: userAgent,
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false })
  }
}
