import { NextRequest, NextResponse } from 'next/server';

// In-memory store for MVP (would use Supabase in production)
const reviewsStore: Map<string, Review[]> = new Map();

export interface Review {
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

// GET /api/reviews?productId=xxx
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');

  if (!productId) {
    return NextResponse.json(
      { error: 'productId is required' },
      { status: 400 }
    );
  }

  const reviews = reviewsStore.get(productId) || [];

  // Calculate aggregate stats
  const stats = calculateStats(reviews);

  return NextResponse.json({
    reviews,
    stats,
    total: reviews.length,
  });
}

// POST /api/reviews
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { productId, rating, tasteRating, qualityRating, comment, userName } = body;

    // Validation
    if (!productId || !rating) {
      return NextResponse.json(
        { error: 'productId and rating are required' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    const review: Review = {
      id: `rev-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      productId,
      userId: `user-${Math.random().toString(36).substr(2, 9)}`, // Anonymous for MVP
      userName: userName || 'Anonymous User',
      rating: Math.min(5, Math.max(1, rating)),
      tasteRating: tasteRating ? Math.min(5, Math.max(1, tasteRating)) : 0,
      qualityRating: qualityRating ? Math.min(5, Math.max(1, qualityRating)) : 0,
      comment: comment || '',
      createdAt: new Date().toISOString(),
      helpful: 0,
    };

    // Add to store
    const existingReviews = reviewsStore.get(productId) || [];
    existingReviews.unshift(review); // Add to beginning
    reviewsStore.set(productId, existingReviews);

    return NextResponse.json({
      success: true,
      review,
    });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    );
  }
}

// Helper to calculate aggregate stats
function calculateStats(reviews: Review[]) {
  if (reviews.length === 0) {
    return {
      averageRating: 0,
      averageTaste: 0,
      averageQuality: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    };
  }

  const sum = reviews.reduce(
    (acc, r) => ({
      rating: acc.rating + r.rating,
      taste: acc.taste + (r.tasteRating || 0),
      quality: acc.quality + (r.qualityRating || 0),
    }),
    { rating: 0, taste: 0, quality: 0 }
  );

  const tasteCount = reviews.filter(r => r.tasteRating > 0).length;
  const qualityCount = reviews.filter(r => r.qualityRating > 0).length;

  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach(r => {
    distribution[r.rating] = (distribution[r.rating] || 0) + 1;
  });

  return {
    averageRating: Math.round((sum.rating / reviews.length) * 10) / 10,
    averageTaste: tasteCount > 0 ? Math.round((sum.taste / tasteCount) * 10) / 10 : 0,
    averageQuality: qualityCount > 0 ? Math.round((sum.quality / qualityCount) * 10) / 10 : 0,
    distribution,
  };
}
