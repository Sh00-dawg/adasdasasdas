import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { productSlug, step } = await req.json()

    const { data: product } = await supabaseAdmin
      .from('products')
      .select('id, name')
      .eq('slug', productSlug)
      .single()

    if (!product) return NextResponse.json({ ok: false })

    await supabaseAdmin.from('abandoned_checkouts').insert({
      product_id: product.id,
      product_name: product.name,
      step: step || 'Unknown',
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json({ ok: false })
  }
}
