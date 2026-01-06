'use client';

import { useState, useEffect } from 'react';
import { Star, ThumbsUp, MessageSquare, Send, User } from 'lucide-react';

interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  tasteRating: number;
  qualityRating: number;
  comment: string;
  createdAt: string;
  helpful: number;
}

interface ReviewStats {
  averageRating: number;
  averageTaste: number;
  averageQuality: number;
  distribution: Record<number, number>;
}

interface ReviewSectionProps {
  productId: string;
}

export function ReviewSection({ productId }: ReviewSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [rating, setRating] = useState(0);
  const [tasteRating, setTasteRating] = useState(0);
  const [qualityRating, setQualityRating] = useState(0);
  const [comment, setComment] = useState('');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/reviews?productId=${productId}`);
      const data = await response.json();
      setReviews(data.reviews || []);
      setStats(data.stats || null);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          rating,
          tasteRating: tasteRating || undefined,
          qualityRating: qualityRating || undefined,
          comment,
          userName: userName || undefined,
        }),
      });

      if (response.ok) {
        // Reset form
        setRating(0);
        setTasteRating(0);
        setQualityRating(0);
        setComment('');
        setShowForm(false);
        // Refresh reviews
        fetchReviews();
      }
    } catch (error) {
      console.error('Failed to submit review:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border rounded-xl overflow-hidden">
      {/* Header with stats */}
      <div className="bg-gray-50 p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-800">Reviews</h3>
            <span className="text-sm text-gray-500">({reviews.length})</span>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="text-sm px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            Write Review
          </button>
        </div>

        {stats && stats.averageRating > 0 && (
          <div className="mt-3 flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold text-gray-800">
                {stats.averageRating.toFixed(1)}
              </div>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(stats.averageRating)
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
            {stats.averageTaste > 0 && (
              <div className="text-sm text-gray-600">
                Taste: <span className="font-medium">{stats.averageTaste.toFixed(1)}</span>
              </div>
            )}
            {stats.averageQuality > 0 && (
              <div className="text-sm text-gray-600">
                Quality: <span className="font-medium">{stats.averageQuality.toFixed(1)}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-4 bg-emerald-50 border-b">
          <div className="space-y-4">
            {/* Overall Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Overall Rating *
              </label>
              <StarRating value={rating} onChange={setRating} />
            </div>

            {/* Taste & Quality Ratings */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Taste
                </label>
                <StarRating value={tasteRating} onChange={setTasteRating} size="sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quality
                </label>
                <StarRating value={qualityRating} onChange={setQualityRating} size="sm" />
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your Name (optional)
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Anonymous"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Comment (optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts about this product..."
                rows={3}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
              />
            </div>

            {/* Submit */}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rating === 0 || submitting}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Reviews List */}
      <div className="divide-y max-h-[400px] overflow-y-auto">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <MessageSquare className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p>No reviews yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))
        )}
      </div>
    </div>
  );
}

function StarRating({
  value,
  onChange,
  size = 'md',
}: {
  value: number;
  onChange: (v: number) => void;
  size?: 'sm' | 'md';
}) {
  const [hover, setHover] = useState(0);
  const starSize = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="focus:outline-none"
        >
          <Star
            className={`${starSize} transition-colors ${
              star <= (hover || value)
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
          <User className="w-5 h-5 text-gray-500" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-medium text-gray-800">{review.userName}</span>
              <span className="text-sm text-gray-400 ml-2">
                {formatDate(review.createdAt)}
              </span>
            </div>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= review.rating
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>

          {(review.tasteRating > 0 || review.qualityRating > 0) && (
            <div className="flex gap-4 mt-1 text-xs text-gray-500">
              {review.tasteRating > 0 && (
                <span>Taste: {review.tasteRating}/5</span>
              )}
              {review.qualityRating > 0 && (
                <span>Quality: {review.qualityRating}/5</span>
              )}
            </div>
          )}

          {review.comment && (
            <p className="mt-2 text-gray-600 text-sm">{review.comment}</p>
          )}

          {review.helpful > 0 && (
            <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
              <ThumbsUp className="w-3 h-3" />
              <span>{review.helpful} found this helpful</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
