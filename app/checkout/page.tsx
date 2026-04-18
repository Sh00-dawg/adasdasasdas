import { supabaseAdmin } from '@/lib/supabase'
import Nav from '@/components/Nav'
import CheckoutForm from '@/components/CheckoutForm'
import { notFound } from 'next/navigation'

interface Props {
  searchParams: { product?: string }
}

export default async function CheckoutPage({ searchParams }: Props) {
  const slug = searchParams.product
  if (!slug) notFound()

  const { data: product } = await supabaseAdmin
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('active', true)
    .single()

  if (!product) notFound()

  return (
    <div className="min-h-screen bg-nyx-bg">
      <Nav />
      <div className="pt-24 pb-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Left: Order summary */}
            <div>
              <div className="mb-8">
                <a href="/" className="text-sm text-nyx-muted hover:text-white transition-colors">← Back to store</a>
              </div>

              <div className="bg-nyx-surface border border-nyx-border rounded-2xl p-6 mb-6">
                <div className="text-3xl mb-4">{product.icon}</div>
                <h2 className="text-xl font-semibold text-white mb-2">{product.name}</h2>
                <p className="text-sm text-nyx-muted mb-5 leading-relaxed">{product.description}</p>

                <div className="border-t border-nyx-border pt-4 space-y-2">
                  {product.features.map((f: string) => (
                    <div key={f} className="flex items-center gap-2 text-sm text-gray-400">
                      <span className="text-nyx-purple">✓</span> {f}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-nyx-surface border border-nyx-border rounded-xl p-5">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>{product.name}</span>
                  <span>${(product.price_cents / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-400 mb-3">
                  <span>Lifetime license</span>
                  <span className="text-green-400">Included</span>
                </div>
                <div className="border-t border-nyx-border pt-3 flex justify-between font-semibold text-white">
                  <span>Total</span>
                  <span>${(product.price_cents / 100).toFixed(2)} USD</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-nyx-muted">
                <span>🔒</span>
                <span>Secured by Stripe · Your card data never touches our servers</span>
              </div>
            </div>

            {/* Right: Payment form */}
            <div className="pt-12 md:pt-0">
              <h1 className="text-2xl font-semibold text-white mb-8">Payment details</h1>
              <CheckoutForm product={product} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
