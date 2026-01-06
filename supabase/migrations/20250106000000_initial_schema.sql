-- PureScan Database Schema
-- Version 1.0

-- Using built-in gen_random_uuid() for UUID generation (PostgreSQL 13+)

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    display_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User dietary preferences
CREATE TABLE public.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    -- Religious preferences
    is_halal BOOLEAN DEFAULT FALSE,
    is_kosher BOOLEAN DEFAULT FALSE,
    is_vegetarian BOOLEAN DEFAULT FALSE,
    is_vegan BOOLEAN DEFAULT FALSE,
    -- Allergens (Top 9)
    avoid_peanuts BOOLEAN DEFAULT FALSE,
    avoid_tree_nuts BOOLEAN DEFAULT FALSE,
    avoid_milk BOOLEAN DEFAULT FALSE,
    avoid_eggs BOOLEAN DEFAULT FALSE,
    avoid_wheat BOOLEAN DEFAULT FALSE,
    avoid_soy BOOLEAN DEFAULT FALSE,
    avoid_fish BOOLEAN DEFAULT FALSE,
    avoid_shellfish BOOLEAN DEFAULT FALSE,
    avoid_sesame BOOLEAN DEFAULT FALSE,
    -- Medical conditions
    has_diabetes BOOLEAN DEFAULT FALSE,
    has_kidney_disease BOOLEAN DEFAULT FALSE,
    -- Other
    avoid_alcohol BOOLEAN DEFAULT FALSE,
    avoid_pork BOOLEAN DEFAULT FALSE,
    avoid_gelatin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Ingredients master list
CREATE TABLE public.ingredients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    name_variations TEXT[], -- Alternative names
    -- Risk flags
    is_haram BOOLEAN DEFAULT FALSE, -- Definitely not halal
    is_mashbooh BOOLEAN DEFAULT FALSE, -- Doubtful/unknown source
    is_not_kosher BOOLEAN DEFAULT FALSE,
    is_animal_derived BOOLEAN DEFAULT FALSE,
    -- Allergen flags
    contains_peanuts BOOLEAN DEFAULT FALSE,
    contains_tree_nuts BOOLEAN DEFAULT FALSE,
    contains_milk BOOLEAN DEFAULT FALSE,
    contains_eggs BOOLEAN DEFAULT FALSE,
    contains_wheat BOOLEAN DEFAULT FALSE,
    contains_soy BOOLEAN DEFAULT FALSE,
    contains_fish BOOLEAN DEFAULT FALSE,
    contains_shellfish BOOLEAN DEFAULT FALSE,
    contains_sesame BOOLEAN DEFAULT FALSE,
    -- Health flags
    is_artificial_additive BOOLEAN DEFAULT FALSE,
    sugar_content_level TEXT CHECK (sugar_content_level IN ('none', 'low', 'medium', 'high')),
    sodium_content_level TEXT CHECK (sodium_content_level IN ('none', 'low', 'medium', 'high')),
    -- E-number if applicable
    e_number TEXT,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products table
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    barcode TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    category TEXT,
    image_url TEXT,
    -- Nutritional info per 100g
    calories DECIMAL,
    fat DECIMAL,
    saturated_fat DECIMAL,
    carbohydrates DECIMAL,
    sugars DECIMAL,
    fiber DECIMAL,
    protein DECIMAL,
    sodium DECIMAL,
    -- Computed health score (0-100)
    health_score INTEGER CHECK (health_score >= 0 AND health_score <= 100),
    -- Verification status
    is_verified BOOLEAN DEFAULT FALSE,
    verification_source TEXT,
    -- Raw data from OpenFoodFacts
    raw_ingredients_text TEXT,
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product-Ingredients join table
CREATE TABLE public.product_ingredients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    ingredient_id UUID REFERENCES public.ingredients(id) ON DELETE CASCADE,
    quantity_percent DECIMAL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(product_id, ingredient_id)
);

-- User scan history
CREATE TABLE public.scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    scanned_at TIMESTAMPTZ DEFAULT NOW(),
    compliance_result JSONB -- Stores the full compliance report
);

-- Product reviews
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    taste_rating INTEGER CHECK (taste_rating >= 1 AND taste_rating <= 5),
    quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, product_id)
);

-- Certifications (Halal/Kosher bodies)
CREATE TABLE public.certifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('halal', 'kosher', 'organic', 'vegan')),
    country TEXT,
    logo_url TEXT,
    is_trusted BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product certifications
CREATE TABLE public.product_certifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    certification_id UUID REFERENCES public.certifications(id) ON DELETE CASCADE,
    verified_at TIMESTAMPTZ,
    UNIQUE(product_id, certification_id)
);

-- Indexes for performance
CREATE INDEX idx_products_barcode ON public.products(barcode);
CREATE INDEX idx_scans_user_id ON public.scans(user_id);
CREATE INDEX idx_scans_product_id ON public.scans(product_id);
CREATE INDEX idx_ingredients_name ON public.ingredients(name);

-- Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own preferences" ON public.user_preferences
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own scans" ON public.scans
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own reviews" ON public.reviews
    FOR ALL USING (auth.uid() = user_id);

-- Stores table for price comparison
CREATE TABLE public.stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    chain TEXT,
    country TEXT NOT NULL DEFAULT 'US',
    address TEXT,
    latitude DECIMAL,
    longitude DECIMAL,
    logo_url TEXT,
    website_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product prices at different stores
CREATE TABLE public.prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
    price DECIMAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    unit TEXT DEFAULT 'item', -- 'item', 'kg', 'lb', 'oz'
    is_on_sale BOOLEAN DEFAULT FALSE,
    sale_price DECIMAL,
    sale_ends_at TIMESTAMPTZ,
    reported_by UUID REFERENCES public.users(id),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for price queries
CREATE INDEX idx_prices_product_id ON public.prices(product_id);
CREATE INDEX idx_prices_store_id ON public.prices(store_id);
CREATE INDEX idx_stores_country ON public.stores(country);

-- Public read access for products and ingredients
CREATE POLICY "Anyone can view products" ON public.products
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view ingredients" ON public.ingredients
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view certifications" ON public.certifications
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view stores" ON public.stores
    FOR SELECT USING (true);

CREATE POLICY "Anyone can view prices" ON public.prices
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can report prices" ON public.prices
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
