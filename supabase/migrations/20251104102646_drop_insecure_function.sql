/*
  # Drop insecure admin user function
  
  1. Removes the insecure function that stores passwords as plain text
*/

DROP FUNCTION IF EXISTS create_admin_user;
