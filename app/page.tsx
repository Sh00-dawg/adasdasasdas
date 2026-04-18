import { supabaseAdmin } from '@/lib/supabase'
import Nav from '@/components/Nav'
import ProductCard from '@/components/ProductCard'
import ReviewsSection from '@/components/ReviewsSection'

export const revalidate = 60

export default async function Home() {
  const { data: products } = await supabaseAdmin
    .from('products')
    .select('*')
    .eq('active', true)
    .order('price_cents', { ascending: true })

  const { data: reviews } = await supabaseAdmin
    .from('reviews')
    .select('*, products(name)')
    .order('created_at', { ascending: false })
    .limit(6)

  return (
    <div className="min-h-screen bg-nyx-bg">
      <Nav />

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 text-center relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-nyx-purple/5 blur-3xl rounded-full pointer-events-none" />

        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-nyx-purple/10 border border-nyx-purple/20 rounded-full px-4 py-1.5 text-sm text-nyx-purple mb-8">
            <span className="w-1.5 h-1.5 bg-nyx-purple rounded-full animate-pulse" />
            One-time purchase · Lifetime updates
          </div>

          <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-white mb-6 leading-tight">
            Software built for<br />
            <span className="text-nyx-purple">developers who ship.</span>
          </h1>

          <p className="text-lg text-nyx-muted max-w-xl mx-auto leading-relaxed">
            No subscriptions. No seat limits. Pay once and own your tools forever — with every update included.
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products?.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-y border-nyx-border py-10 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '2,400+', label: 'developers' },
            { value: '$0', label: 'recurring fees' },
            { value: '99.9%', label: 'uptime SLA' },
            { value: '4h', label: 'support response' },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-2xl font-semibold text-white mb-1">{s.value}</div>
              <div className="text-sm text-nyx-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      {reviews && reviews.length > 0 && <ReviewsSection reviews={reviews} />}

      {/* Footer */}
      <footer className="border-t border-nyx-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-nyx-muted text-sm">
            <span className="text-nyx-purple font-medium">nyx</span>.software — built for developers
          </span>
          <span className="text-nyx-muted text-sm">All purchases protected by Stripe</span>
        </div>
      </footer>
    </div>
  )
}
