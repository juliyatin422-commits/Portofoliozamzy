-- Jalankan SQL ini di Supabase SQL Editor (PostgreSQL)
CREATE TABLE IF NOT EXISTS public.projects (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  image TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_created_at
  ON public.projects (created_at DESC);

-- Aktifkan Row Level Security (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Siapa saja boleh membaca daftar proyek (untuk halaman utama index.html)
DROP POLICY IF EXISTS "Public read projects" ON public.projects;
CREATE POLICY "Public read projects"
  ON public.projects FOR SELECT
  USING (true);

-- Untuk Admin Panel berbasis browser (GitHub Pages) menggunakan anon key.
-- Untuk keamanan produksi, disarankan menggunakan Supabase Auth pada policy di bawah.
DROP POLICY IF EXISTS "Allow insert projects" ON public.projects;
CREATE POLICY "Allow insert projects"
  ON public.projects FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update projects" ON public.projects;
CREATE POLICY "Allow update projects"
  ON public.projects FOR UPDATE
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow delete projects" ON public.projects;
CREATE POLICY "Allow delete projects"
  ON public.projects FOR DELETE
  USING (true);
