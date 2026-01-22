-- Storage bucket setup for Klanten CRM
-- Run this in the Supabase SQL Editor after creating the storage bucket

-- First, create the storage bucket via the Supabase Dashboard:
-- 1. Go to Storage in your Supabase project
-- 2. Click "Create bucket"
-- 3. Name it "documents"
-- 4. Set it as private (not public)

-- Then run these policies to allow authenticated users to manage files:

-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'documents');

-- Allow authenticated users to view files
CREATE POLICY "Allow authenticated downloads"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'documents');

-- Allow authenticated users to delete files
CREATE POLICY "Allow authenticated deletes"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'documents');

-- Allow authenticated users to update files
CREATE POLICY "Allow authenticated updates"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'documents');
