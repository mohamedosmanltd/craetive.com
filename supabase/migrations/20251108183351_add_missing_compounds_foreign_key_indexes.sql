/*
  # Add Missing Foreign Key Indexes for Compounds Table

  1. Add Missing Indexes
    - Add index on `compounds.area_id` (foreign key to areas)
    - Add index on `compounds.developer_id` (foreign key to developers)
    - Add index on `resale_listings.compound_id` (foreign key to compounds)

  These indexes are required to optimize foreign key constraint checks
  and JOIN operations on these columns.
*/

-- =====================================================
-- Add Missing Foreign Key Indexes
-- =====================================================

-- Index for compounds.area_id foreign key
CREATE INDEX IF NOT EXISTS idx_compounds_area_id 
ON compounds(area_id);

-- Index for compounds.developer_id foreign key
CREATE INDEX IF NOT EXISTS idx_compounds_developer_id 
ON compounds(developer_id);

-- Index for resale_listings.compound_id foreign key
CREATE INDEX IF NOT EXISTS idx_resale_listings_compound_id 
ON resale_listings(compound_id);