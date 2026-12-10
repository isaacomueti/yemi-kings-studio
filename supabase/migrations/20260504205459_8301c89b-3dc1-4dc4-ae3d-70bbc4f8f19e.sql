ALTER TABLE public.hall_of_fame_queens
  ADD COLUMN IF NOT EXISTS comment TEXT,
  ADD COLUMN IF NOT EXISTS story TEXT;