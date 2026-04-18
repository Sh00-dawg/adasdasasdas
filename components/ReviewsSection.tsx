interface Review {
  id: string
  customer_name: string
  rating: number
  body: string
  created_at: string
  products: { name: string } | null
}

export default function ReviewsSection({ reviews }: { reviews: Review[] }) {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20">
      <h2 className="text-2xl font-semibold text-white mb-2">What customers say</h2>
      <p className="text-nyx-muted text-sm mb-10">Real reviews from verified purchasers</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reviews.map((r) => (
          <div key={r.id} className="bg-nyx-surface border border-nyx-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={n <= r.rating ? 'text-yellow-400' : 'text-nyx-subtle'}>★</span>
                ))}
              </div>
              {r.products && (
                <span className="text-xs text-nyx-muted bg-white/5 px-2 py-0.5 rounded-full">
                  {r.products.name}
                </span>
              )}
            </div>
            {r.body && <p className="text-sm text-gray-300 leading-relaxed mb-3">{r.body}</p>}
            <p className="text-xs text-nyx-muted font-medium">{r.customer_name}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
