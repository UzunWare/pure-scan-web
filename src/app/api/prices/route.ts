import { NextRequest, NextResponse } from 'next/server';
import { priceEngine } from '@/core/PriceEngine';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const productId = searchParams.get('productId');
  const productName = searchParams.get('productName');
  const category = searchParams.get('category');

  if (!productId || !productName) {
    return NextResponse.json(
      { error: 'productId and productName are required' },
      { status: 400 }
    );
  }

  try {
    const comparison = await priceEngine.getPriceComparison(
      productId,
      productName,
      category || undefined
    );

    if (!comparison) {
      return NextResponse.json(
        { error: 'No prices found for this product' },
        { status: 404 }
      );
    }

    return NextResponse.json(comparison);
  } catch (error) {
    console.error('Price comparison error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch price comparison' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, storeId, price, isOnSale, salePrice } = body;

    if (!productId || !storeId || price === undefined) {
      return NextResponse.json(
        { error: 'productId, storeId, and price are required' },
        { status: 400 }
      );
    }

    const success = await priceEngine.reportPrice(
      productId,
      storeId,
      price,
      isOnSale,
      salePrice
    );

    if (success) {
      return NextResponse.json({ message: 'Price reported successfully' });
    } else {
      return NextResponse.json(
        { error: 'Failed to report price' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Report price error:', error);
    return NextResponse.json(
      { error: 'Failed to report price' },
      { status: 500 }
    );
  }
}
