'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'

interface Review { id: string; reviewer_name: string; rating: number; comment: string; created_at: string }

export default function ProductReviews({ productId, reviews }: { productId: string; reviews: Review[] }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ reviewer_name: '', rating: 5, comment: '', order_number: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [localReviews, setLocalReviews] = useState(reviews)
  const avgRating = localReviews.length ? localReviews.reduce((s, r) => s + r.rating, 0) / localReviews.length : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.reviewer_name || !form.comment) return
    setSubmitting(true)
    const supabase = createClient()
    const { data } = await supabase.from('reviews').insert({
      product_id: productId, reviewer_name: form.reviewer_name,
      rating: form.rating, comment: form.comment,
      order_number: form.order_number || null, is_visible: false,
    }).select().single()
    setSubmitting(false)
    if (data) { setSubmitted(true); setShowForm(false) }
  }

  return (
    <div className="mt-16 border-t pt-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-display text-2xl mb-1">Customer Reviews</h2>
          {localReviews.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex">{[1,2,3,4,5].map(s => <span key={s} className={`text-lg ${s <= Math.round(avgRating) ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>)}</div>
              <span className="text-sm text-gray-500">{avgRating.toFixed(1)} out of 5 ({localReviews.length} reviews)</span>
            </div>
          )}
        </div>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 border border-black text-sm font-medium hover:bg-black hover:text-white transition-colors rounded">
          Write a Review
        </button>
      </div>

      {submitted && (
        <div className="bg-green-50 border border-green-100 rounded-lg p-4 mb-6 text-green-700 text-sm">
          Thank you for your review! It will appear after approval.
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 rounded-xl p-6 mb-8 space-y-4">
          <h3 className="font-medium">Leave a Review</h3>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Your Rating *</label>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(s => (
                <button key={s} type="button" onClick={() => setForm(f => ({...f, rating: s}))} className={`text-2xl transition-colors ${s <= form.rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Your Name *</label>
            <input value={form.reviewer_name} onChange={e => setForm(f => ({...f, reviewer_name: e.target.value}))} required className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black" placeholder="John D." />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Order Number (optional, helps verify purchase)</label>
            <input value={form.order_number} onChange={e => setForm(f => ({...f, order_number: e.target.value}))} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black" placeholder="LX-ABC123" />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Your Review *</label>
            <textarea value={form.comment} onChange={e => setForm(f => ({...f, comment: e.target.value}))} required rows={4} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black resize-none" placeholder="Share your experience with this product..." />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm">Cancel</button>
            <button type="submit" disabled={submitting} className="px-6 py-2 bg-black text-white rounded-lg text-sm disabled:opacity-50">{submitting ? 'Submitting...' : 'Submit Review'}</button>
          </div>
        </form>
      )}

      {localReviews.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg mb-2">No reviews yet</p>
          <p className="text-sm">Be the first to review this product!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {localReviews.map(review => (
            <div key={review.id} className="border-b pb-6">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-medium text-sm">{review.reviewer_name}</p>
                  <div className="flex mt-0.5">{[1,2,3,4,5].map(s => <span key={s} className={`text-sm ${s <= review.rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>)}</div>
                </div>
                <p className="text-xs text-gray-400">{formatDate(review.created_at)}</p>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
