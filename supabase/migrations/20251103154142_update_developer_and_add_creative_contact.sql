/*
  # Remove Developer Contact Fields and Add Creative Company Contact to Projects

  1. Developer Changes
    - Remove phone, email, website fields (contact info moves to Creative company)
    
  2. Project Changes  
    - Add Creative company contact fields:
      - creative_phone (for general inquiries)
      - creative_whatsapp (for WhatsApp contact)
      - creative_email (for email inquiries)
      - sales_rep_name (sales representative name)
      - sales_rep_phone (sales representative phone)
    - Add interactive fields:
      - nearby_landmarks (JSONB) - schools, hospitals, malls, etc.
      - distances (JSONB) - from airport, downtown, etc.
      - transportation (text array) - available transportation
      - project_phase (text) - planning, under_construction, near_completion, ready
      - completion_percentage (numeric) - 0-100%
      - down_payment_percentage (numeric)
      - installment_years (numeric)
      - maintenance_fees (numeric)
      - roi_expected (numeric) - expected ROI percentage
*/

-- Remove developer contact fields (these will be handled by Creative company)
ALTER TABLE developers DROP COLUMN IF EXISTS phone;
ALTER TABLE developers DROP COLUMN IF EXISTS email;
ALTER TABLE developers DROP COLUMN IF EXISTS website;

-- Add Creative company contact fields to projects
ALTER TABLE projects ADD COLUMN IF NOT EXISTS creative_phone text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS creative_whatsapp text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS creative_email text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS sales_rep_name text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS sales_rep_phone text;

-- Add interactive project fields
ALTER TABLE projects ADD COLUMN IF NOT EXISTS nearby_landmarks jsonb DEFAULT '[]'::jsonb;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS distances jsonb DEFAULT '{}'::jsonb;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS transportation text[];
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_phase text DEFAULT 'planning';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS completion_percentage numeric DEFAULT 0;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS down_payment_percentage numeric;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS installment_years numeric;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS maintenance_fees numeric;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS roi_expected numeric;

-- Add check constraints
ALTER TABLE projects ADD CONSTRAINT check_completion_percentage 
  CHECK (completion_percentage >= 0 AND completion_percentage <= 100);

ALTER TABLE projects ADD CONSTRAINT check_project_phase
  CHECK (project_phase IN ('planning', 'under_construction', 'near_completion', 'ready', 'delivered'));
