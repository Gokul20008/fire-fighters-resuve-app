-- Add RLS policy to allow admins to view all profiles with emails
CREATE POLICY "Admins can view all profiles"
  ON public.profiles
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- Update existing profiles to populate email for current users
DO $$
DECLARE
  auth_user RECORD;
BEGIN
  FOR auth_user IN 
    SELECT id, email FROM auth.users
  LOOP
    UPDATE public.profiles
    SET email = auth_user.email
    WHERE id = auth_user.id AND (email IS NULL OR email = '');
  END LOOP;
END $$;