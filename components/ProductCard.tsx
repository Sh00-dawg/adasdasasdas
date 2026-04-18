'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface Product {
  id: string
  name: string
  slug: string
  description: string
  features: string[]
  price_cents: number
  icon: string
  badge: string | null
  featured: boolean
}

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleBuy() {
    setLoading(true)
    try {
      // Track view/click
      await fetch('/api/products/view', {
        method: 'POST',
        body: JSON.stringify({ slug: product.slug }),
        headers: { 'Content-Type': 'application/json' },
      })

      router.push(`/checkout?product=${product.slug}`)
    } catch {
      toast.error('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const price = (product.price_cents / 100).toFixed(0)

  return (
    <div
      className={`relative flex flex-col bg-nyx-surface rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:border-nyx-purple/40 group ${
        product.featured
          ? 'border-nyx-purple/30 shadow-lg shadow-nyx-purple/5'
          : 'border-nyx-border'
      }`}
    >
      {product.featured && (
        <div className="absolute -top-px left-1/2 -translate-x-1/2">
          <span className="inline-block bg-nyx-purple text-nyx-bg text-xs font-semibold px-4 py-1 rounded-b-lg">
            Most popular
          </span>
        </div>
      )}

      <div className="p-7 flex flex-col flex-1 gap-5">
        {/* Header */}
        <div>
          {product.badge && !product.featured && (
            <span className="inline-block text-xs font-medium text-nyx-purple/80 bg-nyx-purple/10 border border-nyx-purple/20 rounded-full px-3 py-0.5 mb-3">
              {product.badge}
            </span>
          )}
          <div className="text-3xl mb-3">{product.icon}</div>
          <h2 className="text-lg font-semibold text-white mb-2">{product.name}</h2>
          <p className="text-sm text-nyx-muted leading-relaxed">{product.description}</p>
        </div>

        {/* Features */}
        <ul className="flex flex-col gap-2 flex-1">
          {product.features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-gray-400">
              <span className="text-nyx-purple mt-0.5 flex-shrink-0">✓</span>
              {f}
            </li>
          ))}
        </ul>

        {/* Price + CTA */}
        <div className="pt-4 border-t border-nyx-border">
          <div className="flex items-baseline gap-1 mb-4">
            <span className="text-3xl font-semibold text-white">${price}</span>
            <span className="text-sm text-nyx-muted">one-time</span>
          </div>
          <button
            onClick={handleBuy}
            disabled={loading}
            className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
              product.featured
                ? 'bg-nyx-purple text-nyx-bg hover:bg-nyx-purple-dim active:scale-[0.98]'
                : 'bg-white/5 border border-nyx-border text-white hover:bg-white/10 hover:border-nyx-purple/30 active:scale-[0.98]'
            } disabled:opacity-50`}
          >
            {loading ? 'Loading…' : 'Buy now →'}
          </button>
        </div>
      </div>
    </div>
  )
}
