/*
  # Create Set Admin Context Function
  
  This function allows setting the admin_user_id in the session configuration
  so that RLS policies can check it.
*/

CREATE OR REPLACE FUNCTION set_admin_context(admin_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM set_config('app.admin_user_id', admin_id::text, false);
END;
$$;

GRANT EXECUTE ON FUNCTION set_admin_context(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION set_admin_context(uuid) TO anon;