-- Complete database reset - Drop everything and recreate from scratch
-- This script removes all tables, policies, and recreates with proper RLS for authenticated users

-- Drop all existing tables
DROP TABLE IF EXISTS public.dishes CASCADE;
DROP TABLE IF EXISTS public.restaurant_tags CASCADE;
DROP TABLE IF EXISTS public.restaurants CASCADE;
DROP TABLE IF EXISTS public.tags CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop triggers and functions
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS update_restaurants_updated_at ON public.restaurants;
DROP TRIGGER IF EXISTS update_dishes_updated_at ON public.dishes;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS public.update_updated_at_column();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create tags table (shared by all users)
CREATE TABLE public.tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT '#84cc16',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on tags but allow all authenticated users to read
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tags_select_authenticated" ON public.tags 
  FOR SELECT 
  TO authenticated 
  USING (true);

-- Insert default tags
INSERT INTO public.tags (name, color) VALUES 
  ('Favorito', '#15803d'),
  ('Não volto', '#ef4444'),
  ('Lugar bonito', '#8b5cf6'),
  ('Saboroso', '#f59e0b')
ON CONFLICT (name) DO NOTHING;

-- Create restaurants table (shared by all users)
CREATE TABLE public.restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  cuisine_type TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('want_to_go', 'been_there')),
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on restaurants - allow all authenticated users full access
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "restaurants_all_authenticated" ON public.restaurants 
  FOR ALL 
  TO authenticated 
  USING (true)
  WITH CHECK (true);

-- Create restaurant_tags junction table
CREATE TABLE public.restaurant_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(restaurant_id, tag_id)
);

-- Enable RLS on restaurant_tags - allow all authenticated users full access
ALTER TABLE public.restaurant_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "restaurant_tags_all_authenticated" ON public.restaurant_tags 
  FOR ALL 
  TO authenticated 
  USING (true)
  WITH CHECK (true);

-- Create dishes table
CREATE TABLE public.dishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  notes TEXT,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on dishes - allow all authenticated users full access
ALTER TABLE public.dishes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "dishes_all_authenticated" ON public.dishes 
  FOR ALL 
  TO authenticated 
  USING (true)
  WITH CHECK (true);

-- Add triggers for updated_at
CREATE TRIGGER update_restaurants_updated_at
  BEFORE UPDATE ON public.restaurants
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_dishes_updated_at
  BEFORE UPDATE ON public.dishes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
