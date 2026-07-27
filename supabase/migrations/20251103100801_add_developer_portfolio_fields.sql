/*
  # Add Developer Portfolio Fields

  ## Changes
  - Add portfolio and statistics fields to developers table
  
  ## New Columns
  - `years_experience` (integer) - Years in business
  - `total_projects` (integer) - Total number of projects
  - `delivered_projects` (integer) - Number of delivered projects
  - `ongoing_projects` (integer) - Current ongoing projects
  - `total_units_delivered` (integer) - Total units delivered
  - `portfolio_en` (text) - Portfolio description in English
  - `portfolio_ar` (text) - Portfolio description in Arabic
  - `headquarters` (text) - Company headquarters location
  - `founded_year` (integer) - Year company was founded
*/

ALTER TABLE developers ADD COLUMN IF NOT EXISTS years_experience integer DEFAULT 0;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS total_projects integer DEFAULT 0;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS delivered_projects integer DEFAULT 0;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS ongoing_projects integer DEFAULT 0;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS total_units_delivered integer DEFAULT 0;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS portfolio_en text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS portfolio_ar text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS headquarters text;
ALTER TABLE developers ADD COLUMN IF NOT EXISTS founded_year integer;
