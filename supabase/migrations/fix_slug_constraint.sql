-- Remove the unique constraint on slug to allow multiple versions
ALTER TABLE public.landing_pages 
DROP CONSTRAINT IF EXISTS landing_pages_slug_key;

-- Add a composite unique constraint: only one published page per slug (without parent_version_id)
CREATE UNIQUE INDEX IF NOT EXISTS idx_landing_pages_slug_published 
ON public.landing_pages(slug) 
WHERE status = 'published' AND parent_version_id IS NULL;

-- Allow multiple draft/pending versions of the same slug with different parent_version_id values
