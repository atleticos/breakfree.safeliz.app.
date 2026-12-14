CREATE POLICY "Authors and staff can update comments"
ON public.community_comments
FOR UPDATE
TO authenticated
USING (author_id = auth.uid() OR public.ces_is_staff() OR public.is_ces_admin())
WITH CHECK (author_id = auth.uid() OR public.ces_is_staff() OR public.is_ces_admin());