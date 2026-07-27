/*
  # Creative Real Estate Database Schema

  ## Overview
  This migration creates a comprehensive database schema for managing real estate projects,
  developers, units, payment plans, and media assets in Egypt.

  ## New Tables

  ### 1. developers
  - `id` (uuid, primary key)
  - `name_en` (text) - Developer name in English
  - `name_ar` (text) - Developer name in Arabic
  - `logo_url` (text) - Developer logo
  - `description_en` (text)
  - `description_ar` (text)
  - `website` (text)
  - `phone` (text)
  - `email` (text)
  - `created_at` (timestamptz)

  ### 2. projects
  - `id` (uuid, primary key)
  - `developer_id` (uuid, foreign key)
  - `name_en` (text) - Project name in English
  - `name_ar` (text) - Project name in Arabic
  - `type` (text) - 'resale' or 'primary'
  - `location_en` (text)
  - `location_ar` (text)
  - `city` (text)
  - `description_en` (text)
  - `description_ar` (text)
  - `main_image` (text)
  - `master_plan_image` (text)
  - `delivery_date` (date)
  - `total_units` (integer)
  - `available_units` (integer)
  - `min_price` (numeric)
  - `max_price` (numeric)
  - `amenities_en` (text[])
  - `amenities_ar` (text[])
  - `status` (text) - 'active', 'sold_out', 'coming_soon'
  - `featured` (boolean)
  - `created_at` (timestamptz)

  ### 3. project_media
  - `id` (uuid, primary key)
  - `project_id` (uuid, foreign key)
  - `type` (text) - 'image' or 'video'
  - `url` (text)
  - `title_en` (text)
  - `title_ar` (text)
  - `order_index` (integer)
  - `created_at` (timestamptz)

  ### 4. units
  - `id` (uuid, primary key)
  - `project_id` (uuid, foreign key)
  - `unit_type` (text) - 'apartment', 'villa', 'duplex', 'penthouse', 'studio'
  - `bedrooms` (integer)
  - `bathrooms` (integer)
  - `area` (numeric)
  - `price` (numeric)
  - `floor` (integer)
  - `finishing` (text) - 'finished', 'semi_finished', 'unfinished'
  - `garden_area` (numeric, nullable)
  - `roof_area` (numeric, nullable)
  - `view_en` (text)
  - `view_ar` (text)
  - `status` (text) - 'available', 'reserved', 'sold'
  - `created_at` (timestamptz)

  ### 5. payment_plans
  - `id` (uuid, primary key)
  - `project_id` (uuid, foreign key)
  - `name_en` (text)
  - `name_ar` (text)
  - `down_payment_percentage` (numeric)
  - `installment_years` (integer)
  - `delivery_percentage` (numeric)
  - `description_en` (text)
  - `description_ar` (text)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Public read access for all tables (anyone can view properties)
  - Write access will be controlled through admin interface later
*/

-- Create developers table
CREATE TABLE IF NOT EXISTS developers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_ar text NOT NULL,
  logo_url text,
  description_en text,
  description_ar text,
  website text,
  phone text,
  email text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE developers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view developers"
  ON developers FOR SELECT
  TO public
  USING (true);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  developer_id uuid REFERENCES developers(id) ON DELETE CASCADE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  type text NOT NULL CHECK (type IN ('resale', 'primary')),
  location_en text NOT NULL,
  location_ar text NOT NULL,
  city text NOT NULL,
  description_en text,
  description_ar text,
  main_image text,
  master_plan_image text,
  delivery_date date,
  total_units integer DEFAULT 0,
  available_units integer DEFAULT 0,
  min_price numeric,
  max_price numeric,
  amenities_en text[],
  amenities_ar text[],
  status text DEFAULT 'active' CHECK (status IN ('active', 'sold_out', 'coming_soon')),
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view projects"
  ON projects FOR SELECT
  TO public
  USING (true);

-- Create project_media table
CREATE TABLE IF NOT EXISTS project_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('image', 'video')),
  url text NOT NULL,
  title_en text,
  title_ar text,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE project_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view project media"
  ON project_media FOR SELECT
  TO public
  USING (true);

-- Create units table
CREATE TABLE IF NOT EXISTS units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  unit_type text NOT NULL CHECK (unit_type IN ('apartment', 'villa', 'duplex', 'penthouse', 'studio', 'townhouse')),
  bedrooms integer DEFAULT 0,
  bathrooms integer DEFAULT 0,
  area numeric NOT NULL,
  price numeric NOT NULL,
  floor integer,
  finishing text CHECK (finishing IN ('finished', 'semi_finished', 'unfinished')),
  garden_area numeric,
  roof_area numeric,
  view_en text,
  view_ar text,
  status text DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view units"
  ON units FOR SELECT
  TO public
  USING (true);

-- Create payment_plans table
CREATE TABLE IF NOT EXISTS payment_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  down_payment_percentage numeric NOT NULL,
  installment_years integer NOT NULL,
  delivery_percentage numeric NOT NULL,
  description_en text,
  description_ar text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payment_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view payment plans"
  ON payment_plans FOR SELECT
  TO public
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_developer ON projects(developer_id);
CREATE INDEX IF NOT EXISTS idx_projects_type ON projects(type);
CREATE INDEX IF NOT EXISTS idx_projects_city ON projects(city);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured);
CREATE INDEX IF NOT EXISTS idx_project_media_project ON project_media(project_id);
CREATE INDEX IF NOT EXISTS idx_units_project ON units(project_id);
CREATE INDEX IF NOT EXISTS idx_units_status ON units(status);
CREATE INDEX IF NOT EXISTS idx_payment_plans_project ON payment_plans(project_id);
