-- Add video/media support columns to gallery_items table
ALTER TABLE public.gallery_items
ADD COLUMN IF NOT EXISTS media_type text DEFAULT 'image',
ADD COLUMN IF NOT EXISTS video_url text,
ADD COLUMN IF NOT EXISTS thumbnail_url text;

-- Add constraint for media_type values
ALTER TABLE public.gallery_items
ADD CONSTRAINT gallery_items_media_type_check 
CHECK (media_type IN ('image', 'video'));

-- Add comment for clarity
COMMENT ON COLUMN public.gallery_items.media_type IS 'Type of media: image or video';
COMMENT ON COLUMN public.gallery_items.video_url IS 'URL for video content (YouTube, Instagram, or direct upload)';
COMMENT ON COLUMN public.gallery_items.thumbnail_url IS 'Thumbnail image URL for video items';