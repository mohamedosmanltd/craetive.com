/*
  # Fix verify_admin_password Function

  1. Drop and recreate the verify_admin_password function
     - Fix the schema reference for pgcrypto functions
     - Use explicit schema qualification for crypt function
  
  2. Ensure pgcrypto extension is properly available
*/

-- Drop existing function
DROP FUNCTION IF EXISTS verify_admin_password(text, text);

-- Recreate function with proper schema references
CREATE OR REPLACE FUNCTION verify_admin_password(
  p_email text,
  p_password text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog, extensions
AS $$
DECLARE
  v_user record;
  v_password_valid boolean;
BEGIN
  SELECT * INTO v_user
  FROM admin_users
  WHERE email = p_email
    AND is_active = true;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF v_user.password_hash IS NULL THEN
    RETURN false;
  END IF;

  v_password_valid := (v_user.password_hash = public.crypt(p_password, v_user.password_hash));

  RETURN v_password_valid;
END;
$$;