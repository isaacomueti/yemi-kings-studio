ALTER TABLE public.booking_requests
  ADD COLUMN IF NOT EXISTS pricing_preference text,
  ADD COLUMN IF NOT EXISTS pricing_note text;