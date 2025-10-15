-- Fix security vulnerability: Remove anonymous access to scanned_items

-- Drop the insecure policies
DROP POLICY IF EXISTS "Users can create their own scans" ON public.scanned_items;
DROP POLICY IF EXISTS "Users can view their own scans" ON public.scanned_items;
DROP POLICY IF EXISTS "Admins can view all scans" ON public.scanned_items;

-- Make user_id NOT NULL to prevent accidental NULL inserts
ALTER TABLE public.scanned_items 
  ALTER COLUMN user_id SET NOT NULL;

-- Create secure policies that require authentication
CREATE POLICY "Authenticated users can create their own scans"
  ON public.scanned_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view only their own scans"
  ON public.scanned_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all scans"
  ON public.scanned_items FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete scans"
  ON public.scanned_items FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));