'use client'
import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

const ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '15px',
      color: '#f0f0f0',
      fontFamily: 'system-ui, sans-serif',
      '::placeholder': { color: '#555' },
    },
    invalid: { color: '#ff6b6b' },
  },
}

function Form({ product }: { product: any }) {
  const stripe = useStripe()
  const elements = useElements()
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!stripe || !elements) return
    if (!name.trim() || !email.trim()) {
      toast.error('Please fill in your name and email.')
      return
    }

    setLoading(true)

    try {
      // 1. Create PaymentIntent on server
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlug: product.slug, customerName: name, customerEmail: email }),
      })
      const { clientSecret, orderId, error: serverError } = await res.json()
      if (serverError) throw new Error(serverError)

      // 2. Confirm payment with Stripe
      const cardNumber = elements.getElement(CardNumberElement)!
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardNumber,
          billing_details: { name, email },
        },
      })

      if (stripeError) throw new Error(stripeError.message)

      if (paymentIntent?.status === 'succeeded') {
        router.push(`/success?order=${orderId}`)
      }
    } catch (err: any) {
      toast.error(err.message || 'Payment failed. Please try again.')

      // Track abandoned checkout
      await fetch('/api/checkout/abandon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlug: product.slug, step: 'Card payment' }),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Contact */}
      <div>
        <p className="text-xs font-medium text-nyx-muted uppercase tracking-wider mb-3">Contact</p>
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Full name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Jane Smith"
              required
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 text-sm text-white placeholder-nyx-muted focus:outline-none focus:border-nyx-purple focus:ring-1 focus:ring-nyx-purple/30 transition"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Email address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="jane@example.com"
              required
              className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 text-sm text-white placeholder-nyx-muted focus:outline-none focus:border-nyx-purple focus:ring-1 focus:ring-nyx-purple/30 transition"
            />
          </div>
        </div>
      </div>

      {/* Payment */}
      <div>
        <p className="text-xs font-medium text-nyx-muted uppercase tracking-wider mb-3">Payment</p>
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Card number</label>
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 focus-within:border-nyx-purple transition">
              <CardNumberElement options={ELEMENT_OPTIONS} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Expiry</label>
              <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 focus-within:border-nyx-purple transition">
                <CardExpiryElement options={ELEMENT_OPTIONS} />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">CVC</label>
              <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 focus-within:border-nyx-purple transition">
                <CardCvcElement options={ELEMENT_OPTIONS} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !stripe}
        className="w-full bg-nyx-purple text-nyx-bg font-semibold py-3.5 rounded-xl text-sm hover:bg-nyx-purple-dim transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-nyx-bg/30 border-t-nyx-bg rounded-full animate-spin" />
            Processing…
          </>
        ) : (
          `Pay $${(product.price_cents / 100).toFixed(2)} →`
        )}
      </button>

      <p className="text-center text-xs text-nyx-muted">
        By purchasing you agree to our terms. All sales final.
      </p>
    </form>
  )
}

export default function CheckoutForm({ product }: { product: any }) {
  return (
    <Elements stripe={stripePromise}>
      <Form product={product} />
    </Elements>
  )
}
