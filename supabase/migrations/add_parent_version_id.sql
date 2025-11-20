-- Add parent_version_id column for version control
ALTER TABLE public.landing_pages
ADD COLUMN parent_version_id uuid REFERENCES public.landing_pages(id) ON DELETE CASCADE;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_landing_pages_parent_version ON public.landing_pages(parent_version_id);
