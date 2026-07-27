/*
  # Create Admin Password Verification Function

  1. New Functions
    - `verify_admin_password` - Verifies admin user password using bcrypt
  
  2. Security
    - Function uses SECURITY DEFINER to access password_hash
    - Only returns boolean result, never exposes password hash
*/

CREATE OR REPLACE FUNCTION verify_admin_password(
  user_email text,
  input_password text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  stored_hash text;
BEGIN
  SELECT password_hash INTO stored_hash
  FROM admin_users
  WHERE email = user_email AND is_active = true;
  
  IF stored_hash IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN (stored_hash = crypt(input_password, stored_hash));
END;
$$;
