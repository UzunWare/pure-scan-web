import { NextRequest, NextResponse } from 'next/server';

// OCR Edge Function for label reading
// Uses OpenAI Vision API to extract ingredients from product images

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, imageUrl } = body;

    if (!imageBase64 && !imageUrl) {
      return NextResponse.json(
        { error: 'Either imageBase64 or imageUrl is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      // Fallback: Return mock data for demo purposes
      console.warn('OpenAI API key not configured, using mock OCR response');
      return NextResponse.json({
        success: true,
        ingredients: mockExtractIngredients(),
        rawText: 'Mock OCR response - configure OPENAI_API_KEY for real OCR',
        confidence: 0.5,
      });
    }

    // Prepare the image content
    const imageContent = imageBase64
      ? { type: 'image_url' as const, image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
      : { type: 'image_url' as const, image_url: { url: imageUrl } };

    // Call OpenAI Vision API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an expert at reading food product labels. Extract the ingredients list from the image.

Return a JSON object with:
- "ingredients": array of ingredient names (lowercase, cleaned)
- "rawText": the raw text you see on the label
- "confidence": your confidence level (0-1) in the extraction

Focus on:
1. The ingredients list section
2. Allergen warnings
3. Any "contains" or "may contain" statements

Return ONLY valid JSON, no markdown or explanation.`,
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Extract the ingredients from this food label:' },
              imageContent,
            ],
          },
        ],
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('OpenAI API error:', error);
      return NextResponse.json(
        { error: 'Failed to process image with OCR' },
        { status: 500 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: 'No response from OCR' },
        { status: 500 }
      );
    }

    // Parse the JSON response
    try {
      // Clean the response (remove markdown code blocks if present)
      const cleanedContent = content
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const result = JSON.parse(cleanedContent);

      return NextResponse.json({
        success: true,
        ingredients: result.ingredients || [],
        rawText: result.rawText || '',
        confidence: result.confidence || 0.8,
      });
    } catch (parseError) {
      console.error('Failed to parse OCR response:', parseError);
      return NextResponse.json({
        success: true,
        ingredients: extractIngredientsFromText(content),
        rawText: content,
        confidence: 0.6,
      });
    }
  } catch (error) {
    console.error('OCR error:', error);
    return NextResponse.json(
      { error: 'Failed to process image' },
      { status: 500 }
    );
  }
}

// Fallback: Extract ingredients from plain text response
function extractIngredientsFromText(text: string): string[] {
  // Simple extraction logic
  const ingredients: string[] = [];

  // Split by common delimiters
  const parts = text.toLowerCase()
    .replace(/ingredients?:?\s*/gi, '')
    .split(/[,;.\n]/)
    .map(s => s.trim())
    .filter(s => s.length > 1 && s.length < 50);

  return parts.slice(0, 30); // Limit to 30 ingredients
}

// Mock ingredients for demo when API key is not available
function mockExtractIngredients(): string[] {
  return [
    'wheat flour',
    'sugar',
    'palm oil',
    'cocoa powder',
    'milk powder',
    'salt',
    'emulsifier (soy lecithin)',
    'natural flavors',
    'baking soda',
  ];
}
