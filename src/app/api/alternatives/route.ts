import { NextRequest, NextResponse } from 'next/server';
import { alternativesEngine } from '@/core/AlternativesEngine';
import { dietaryEngine } from '@/core/DietaryEngine';
import { fetchProductByBarcode } from '@/lib/openfoodfacts';
import { UserPreferences } from '@/core/types';

// GET /api/alternatives?barcode=xxx
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const barcode = searchParams.get('barcode');

  if (!barcode) {
    return NextResponse.json(
      { error: 'barcode is required' },
      { status: 400 }
    );
  }

  try {
    // Fetch the current product
    const product = await fetchProductByBarcode(barcode);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Use default preferences for API (client should pass preferences)
    const defaultPreferences: UserPreferences = {
      isHalal: false,
      isKosher: false,
      isVegetarian: false,
      isVegan: false,
      avoidPeanuts: false,
      avoidTreeNuts: false,
      avoidMilk: false,
      avoidEggs: false,
      avoidWheat: false,
      avoidSoy: false,
      avoidFish: false,
      avoidShellfish: false,
      avoidSesame: false,
      hasDiabetes: false,
      hasKidneyDisease: false,
      avoidAlcohol: false,
      avoidPork: false,
      avoidGelatin: false,
    };

    const report = dietaryEngine.analyzeProduct(product, defaultPreferences);
    const alternatives = await alternativesEngine.findAlternatives(
      product,
      report,
      defaultPreferences,
      5
    );

    return NextResponse.json({
      success: true,
      currentProduct: {
        barcode: product.barcode,
        name: product.name,
        healthScore: report.healthScore,
      },
      alternatives: alternatives.map(alt => ({
        barcode: alt.product.barcode,
        name: alt.product.name,
        brand: alt.product.brand,
        imageUrl: alt.product.imageUrl,
        healthScore: alt.report.healthScore,
        overallStatus: alt.report.overallStatus,
        reasons: alt.reasons,
        improvement: alt.improvement,
      })),
    });
  } catch (error) {
    console.error('Error finding alternatives:', error);
    return NextResponse.json(
      { error: 'Failed to find alternatives' },
      { status: 500 }
    );
  }
}

// POST /api/alternatives (with preferences in body)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { barcode, preferences } = body;

    if (!barcode) {
      return NextResponse.json(
        { error: 'barcode is required' },
        { status: 400 }
      );
    }

    // Fetch the current product
    const product = await fetchProductByBarcode(barcode);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const report = dietaryEngine.analyzeProduct(product, preferences);
    const alternatives = await alternativesEngine.findAlternatives(
      product,
      report,
      preferences,
      5
    );

    return NextResponse.json({
      success: true,
      currentProduct: {
        barcode: product.barcode,
        name: product.name,
        healthScore: report.healthScore,
      },
      alternatives: alternatives.map(alt => ({
        barcode: alt.product.barcode,
        name: alt.product.name,
        brand: alt.product.brand,
        imageUrl: alt.product.imageUrl,
        healthScore: alt.report.healthScore,
        overallStatus: alt.report.overallStatus,
        reasons: alt.reasons,
        improvement: alt.improvement,
      })),
    });
  } catch (error) {
    console.error('Error finding alternatives:', error);
    return NextResponse.json(
      { error: 'Failed to find alternatives' },
      { status: 500 }
    );
  }
}
