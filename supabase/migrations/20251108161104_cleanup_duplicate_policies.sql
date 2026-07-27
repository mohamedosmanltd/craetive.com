/*
  # Cleanup Duplicate Policies

  1. Remove old duplicate policies
    - Remove old admin_users SELECT policy
    - Remove old compounds policies
    
  2. Keep only the new consolidated policies
*/

-- Remove old admin_users SELECT policy
DROP POLICY IF EXISTS "Admin users can read records" ON admin_users;

-- Remove old compounds policies
DROP POLICY IF EXISTS "Admins can manage compounds" ON compounds;
DROP POLICY IF EXISTS "Admins can view all compounds" ON compounds;
DROP POLICY IF EXISTS "View active compounds" ON compounds;
