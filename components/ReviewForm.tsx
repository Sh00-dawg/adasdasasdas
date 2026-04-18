'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function ReviewForm({ orderId, alreadyReviewed }: { orderId: string; alreadyReviewed: boolean }) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [body, setBody] = useState('')
  const [submitted, setSubmitted] = useState(alreadyReviewed)
  const [loading, setLoading] = useState(false)

  if (submitted) {
    return (
      <div className="text-center py-6">
        <div className="text-3xl mb-3">🙏</div>
        <p className="text-green-400 font-medium">Review submitted — thank you!</p>
        <p className="text-sm text-nyx-muted mt-1">Your feedback helps the community.</p>
      </div>
    )
  }

  async function handleSubmit() {
    if (!rating) { toast.error('Please select a star rating.'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, rating, body }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSubmitted(true)
      toast.success('Review submitted!')
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit review.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Star rating */}
      <div>
        <p className="text-sm text-gray-400 mb-3">Rating</p>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onMouseEnter={() => setHovered(n)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(n)}
              className="text-3xl transition-transform hover:scale-110 active:scale-95"
            >
              <span className={(hovered || rating) >= n ? 'text-yellow-400' : 'text-nyx-subtle'}>★</span>
            </button>
          ))}
        </div>
      </div>

      {/* Comment */}
      <div>
        <label className="block text-sm text-gray-400 mb-1.5">Comment <span className="text-nyx-muted">(optional)</span></label>
        <textarea
          value={body}
          onChange={e => setBody(e.target.value)}
          rows={3}
          placeholder="Share what you loved or how it could be better…"
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-4 py-3 text-sm text-white placeholder-nyx-muted focus:outline-none focus:border-nyx-purple focus:ring-1 focus:ring-nyx-purple/30 transition resize-none"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading || !rating}
        className="w-full bg-nyx-purple text-nyx-bg font-semibold py-3 rounded-xl text-sm hover:bg-nyx-purple-dim transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? 'Submitting…' : 'Submit review'}
      </button>
    </div>
  )
}
