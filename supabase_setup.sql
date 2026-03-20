-- Enable the UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create the onboarding_submissions table
CREATE TABLE IF NOT EXISTS public.onboarding_submissions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id text NOT NULL,
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text DEFAULT 'SITE NOVO',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.onboarding_submissions ENABLE ROW LEVEL SECURITY;

-- If you already had the table, add the status column
ALTER TABLE public.onboarding_submissions ADD COLUMN IF NOT EXISTS status text DEFAULT 'SITE NOVO';

-- Allow anyone to insert (since the form is public)
CREATE POLICY "Allow public insert" ON public.onboarding_submissions FOR INSERT WITH CHECK (true);

-- Allow authenticated users (e.g. admins) to select all
CREATE POLICY "Allow auth select" ON public.onboarding_submissions FOR SELECT USING (auth.role() = 'authenticated');

-- Create a storage bucket for form uploads
INSERT INTO storage.buckets (id, name, public) 
VALUES ('form_uploads', 'form_uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public uploads to the bucket
CREATE POLICY "Public Uploads" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'form_uploads');

-- Allow public to read the files (optional, but good for previews)
CREATE POLICY "Public Read" ON storage.objects
FOR SELECT USING (bucket_id = 'form_uploads');
