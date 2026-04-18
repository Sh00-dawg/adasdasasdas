import { supabaseAdmin } from '@/lib/supabase'
import Nav from '@/components/Nav'
import ReviewForm from '@/components/ReviewForm'
import { notFound } from 'next/navigation'

interface Props {
  searchParams: { order?: string }
}

export default async function SuccessPage({ searchParams }: Props) {
  const orderId = searchParams.order
  if (!orderId) notFound()

  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .eq('status', 'paid')
    .single()

  if (!order) {
    return (
      <div className="min-h-screen bg-nyx-bg flex items-center justify-center">
        <Nav />
        <div className="text-center pt-20">
          <p className="text-nyx-muted">Order not found or payment still processing.</p>
          <a href="/" className="text-nyx-purple text-sm mt-4 inline-block hover:underline">← Back to store</a>
        </div>
      </div>
    )
  }

  // Check if already reviewed
  const { data: existingReview } = await supabaseAdmin
    .from('reviews')
    .select('id')
    .eq('order_id', orderId)
    .single()

  return (
    <div className="min-h-screen bg-nyx-bg">
      <Nav />
      <div className="pt-28 pb-20 px-6">
        <div className="max-w-lg mx-auto">

          {/* Success header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
              <span className="text-2xl">✓</span>
            </div>
            <h1 className="text-3xl font-semibold text-white mb-2">Payment confirmed!</h1>
            <p className="text-nyx-muted">
              Thanks, <span className="text-white">{order.customer_name.split(' ')[0]}</span>! Check{' '}
              <span className="text-white">{order.customer_email}</span> for your license key and receipt.
            </p>
          </div>

          {/* Order summary */}
          <div className="bg-nyx-surface border border-nyx-border rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between mb-5 pb-5 border-b border-nyx-border">
              <div>
                <p className="text-xs text-nyx-muted mb-1">Product</p>
                <p className="font-semibold text-white">{order.product_name}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-nyx-muted mb-1">Amount paid</p>
                <p className="font-semibold text-white">${(order.amount_cents / 100).toFixed(2)}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-nyx-muted mb-2">Your license key</p>
              <div className="bg-nyx-bg border border-nyx-purple/20 rounded-xl p-4 text-center">
                <code className="text-nyx-purple font-mono text-base tracking-widest select-all">
                  {order.license_key}
                </code>
              </div>
              <p className="text-xs text-nyx-muted mt-2 text-center">Click to select all · Also sent to your email</p>
            </div>
          </div>

          {/* Review form */}
          <div className="bg-nyx-surface border border-nyx-border rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-1">Share your experience</h2>
            <p className="text-sm text-nyx-muted mb-5">Your review helps other developers discover the right tools.</p>
            <ReviewForm orderId={order.id} alreadyReviewed={!!existingReview} />
          </div>

          <div className="text-center mt-8">
            <a href="/" className="text-sm text-nyx-muted hover:text-white transition-colors">
              ← Explore more products
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
