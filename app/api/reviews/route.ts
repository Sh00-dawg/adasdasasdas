import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { orderId, rating, body } = await req.json()

    if (!orderId || !rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Invalid review data' }, { status: 400 })
    }

    // Verify order is paid
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('id, customer_name, product_id, status')
      .eq('id', orderId)
      .eq('status', 'paid')
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found or not paid' }, { status: 404 })
    }

    // Check if already reviewed
    const { data: existing } = await supabaseAdmin
      .from('reviews')
      .select('id')
      .eq('order_id', orderId)
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Already reviewed' }, { status: 409 })
    }

    const { data: review, error: reviewError } = await supabaseAdmin
      .from('reviews')
      .insert({
        order_id: orderId,
        product_id: order.product_id,
        customer_name: order.customer_name,
        rating,
        body: body?.trim() || null,
      })
      .select()
      .single()

    if (reviewError) throw reviewError

    return NextResponse.json({ review })
  } catch (err: any) {
    console.error('Review error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
