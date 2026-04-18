import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase'
import { sendLicenseEmail, sendReceiptEmail } from '@/lib/email'
import Stripe from 'stripe'

export const config = { api: { bodyParser: false } }

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    console.error('Webhook signature error:', err.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent

    // Find order by payment intent id
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('stripe_payment_intent_id', pi.id)
      .single()

    if (error || !order) {
      console.error('Order not found for PI:', pi.id)
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Mark as paid
    await supabaseAdmin
      .from('orders')
      .update({ status: 'paid' })
      .eq('id', order.id)

    // Send emails (fire and forget — don't block webhook response)
    const emailData = {
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      productName: order.product_name,
      amountCents: order.amount_cents,
      licenseKey: order.license_key,
      orderId: order.id,
    }

    Promise.all([
      sendLicenseEmail(emailData),
      sendReceiptEmail(emailData),
    ])
      .then(() => supabaseAdmin.from('orders').update({ email_sent: true }).eq('id', order.id))
      .catch(err => console.error('Email send error:', err))
  }

  if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object as Stripe.PaymentIntent
    const meta = pi.metadata

    // Track abandoned checkout on failed payment
    if (meta?.productId) {
      await supabaseAdmin.from('abandoned_checkouts').insert({
        product_id: meta.productId,
        product_name: meta.productName || 'Unknown',
        step: 'Payment failed',
      })
    }
  }

  return NextResponse.json({ received: true })
}
