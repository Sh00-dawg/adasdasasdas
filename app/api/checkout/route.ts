import { NextRequest, NextResponse } from 'next/server'
import { stripe, generateLicenseKey } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const { productSlug, customerName, customerEmail } = await req.json()

    if (!productSlug || !customerName || !customerEmail) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Fetch product from DB
    const { data: product, error: productError } = await supabaseAdmin
      .from('products')
      .select('*')
      .eq('slug', productSlug)
      .eq('active', true)
      .single()

    if (productError || !product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: product.price_cents,
      currency: 'usd',
      metadata: {
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        customerName,
        customerEmail,
      },
      receipt_email: customerEmail,
      description: `${product.name} — Nyx lifetime license`,
    })

    // Generate license key
    const licenseKey = generateLicenseKey()

    // Create pending order in DB
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        stripe_session_id: paymentIntent.id, // using PI id as session identifier
        stripe_payment_intent_id: paymentIntent.id,
        customer_name: customerName,
        customer_email: customerEmail,
        product_id: product.id,
        product_name: product.name,
        amount_cents: product.price_cents,
        license_key: licenseKey,
        status: 'pending',
      })
      .select()
      .single()

    if (orderError) {
      console.error('Order insert error:', orderError)
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
    }

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      orderId: order.id,
    })
  } catch (err: any) {
    console.error('Checkout error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
