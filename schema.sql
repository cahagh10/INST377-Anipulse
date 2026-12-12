CREATE TABLE IF NOT EXISTS public.watchlists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  anime_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  studio TEXT DEFAULT 'Unknown Studio',
  score NUMERIC(4,2),
  image_url TEXT,
  status TEXT DEFAULT 'Plan to Watch',
  tags TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.watchlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write for demo"
ON public.watchlists
FOR ALL
USING (true)
WITH CHECK (true);