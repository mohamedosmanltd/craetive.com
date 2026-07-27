/*
  # Enhanced Developer and Project Schema

  1. Developer Enhancements
    - Add featured column
    - Add comprehensive company information
    - Add partners, design companies, facility management
    - Add key personnel and certifications
    - Add gallery images
    
  2. Project Enhancements
    - Add featured column
    - Add image galleries and master plans
    - Add videos and virtual tours
    - Add payment plans and documents
    - Add available units tracking
*/

-- Add featured to developers
ALTER TABLE developers ADD COLUMN IF NOT EXISTS featured boolean DEFAULT false;

-- Add developer comprehensive fields
ALTER TABLE developers ADD COLUMN IF NOT EXISTS about_en text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS about_ar text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS vision_en text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS vision_ar text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS mission_en text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS mission_ar text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS partners jsonb DEFAULT '[]'::jsonb;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS design_companies jsonb DEFAULT '[]'::jsonb;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS facility_management jsonb DEFAULT '[]'::jsonb;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS board_members jsonb DEFAULT '[]'::jsonb;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS key_executives jsonb DEFAULT '[]'::jsonb;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS certifications text[];
ALTER TABLE developers ADD COLUMN IF NOT EXISTS gallery_images text[];

-- Add project comprehensive fields
ALTER TABLE projects ADD COLUMN IF NOT EXISTS featured boolean DEFAULT false;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS gallery_images text[];
ALTER TABLE projects ADD COLUMN IF NOT EXISTS master_plan_images text[];
ALTER TABLE projects ADD COLUMN IF NOT EXISTS unit_images jsonb DEFAULT '[]'::jsonb;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS video_urls text[];
ALTER TABLE projects ADD COLUMN IF NOT EXISTS virtual_tour_url text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS payment_plans jsonb DEFAULT '[]'::jsonb;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS payment_plan_images text[];
ALTER TABLE projects ADD COLUMN IF NOT EXISTS available_units_details jsonb DEFAULT '[]'::jsonb;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_area numeric;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS unit_types text[];
ALTER TABLE projects ADD COLUMN IF NOT EXISTS finishing_types text[];
ALTER TABLE projects ADD COLUMN IF NOT EXISTS handover_date text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS brochure_url text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS floor_plans jsonb DEFAULT '[]'::jsonb;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_developers_featured ON developers(featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_projects_developer ON projects(developer_id);
CREATE INDEX IF NOT EXISTS idx_resale_featured ON resale_listings(featured) WHERE featured = true AND status = 'approved';
