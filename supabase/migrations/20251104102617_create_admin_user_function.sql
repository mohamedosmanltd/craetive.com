/*
  # Create admin user function
  
  1. Creates a database function to handle admin user creation
  2. This function will be called from the frontend to create admin users
  3. It bypasses RLS and creates users with proper permissions
*/

CREATE OR REPLACE FUNCTION create_admin_user(
  user_email TEXT,
  user_password TEXT,
  user_full_name TEXT,
  user_role TEXT,
  user_permissions JSONB
) RETURNS JSONB
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  new_user_id UUID;
  auth_user_id UUID;
BEGIN
  new_user_id := gen_random_uuid();
  
  INSERT INTO admin_users (
    id,
    email,
    password_hash,
    full_name,
    role,
    permissions,
    is_active
  ) VALUES (
    new_user_id,
    user_email,
    user_password,
    user_full_name,
    user_role,
    user_permissions,
    true
  );
  
  RETURN jsonb_build_object(
    'success', true,
    'user_id', new_user_id,
    'email', user_email
  );
EXCEPTION
  WHEN unique_violation THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'User already exists'
    );
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

GRANT EXECUTE ON FUNCTION create_admin_user TO authenticated, anon;
