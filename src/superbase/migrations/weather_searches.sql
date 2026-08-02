/*
# Create weather_searches table (single-tenant, no auth)

1. Purpose
   Stores the user's recent city searches for the Weather app so they can
   quickly re-select a previously searched location across reloads.

2. New Tables
   - `weather_searches`
     - `id` (uuid, primary key)
     - `city_name` (text, not null) — display name of the city
     - `latitude` (double precision, not null)
     - `longitude` (double precision, not null)
     - `country` (text) — country code/name from geocoding
     - `admin1` (text) — region/state from geocoding
     - `timezone` (text) — IANA timezone id from geocoding
     - `last_weather_label` (text) — last known condition text e.g. "Partly cloudy"
     - `last_temperature` (double precision) — last known current temperature (°C)
     - `searched_at` (timestamptz, default now()) — last time this city was searched
   - Unique constraint on (city_name, latitude, longitude) so re-searching a city
     upserts instead of creating duplicate rows.

3. Security
   - Enable RLS on `weather_searches`.
   - This is a single-tenant app with no sign-in screen, so data is intentionally
     shared/public. Allow anon + authenticated full CRUD with USING (true).
*/

CREATE TABLE IF NOT EXISTS weather_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_name text NOT NULL,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  country text,
  admin1 text,
  timezone text,
  last_weather_label text,
  last_temperature double precision,
  searched_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE weather_searches ENABLE ROW LEVEL SECURITY;

-- Unique so re-searching a city updates the existing row instead of duplicating.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'weather_searches_city_loc_key'
  ) THEN
    ALTER TABLE weather_searches
      ADD CONSTRAINT weather_searches_city_loc_key
      UNIQUE (city_name, latitude, longitude);
  END IF;
END $$;

DROP POLICY IF EXISTS "anon_select_weather_searches" ON weather_searches;
CREATE POLICY "anon_select_weather_searches" ON weather_searches FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_weather_searches" ON weather_searches;
CREATE POLICY "anon_insert_weather_searches" ON weather_searches FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_weather_searches" ON weather_searches;
CREATE POLICY "anon_update_weather_searches" ON weather_searches FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_weather_searches" ON weather_searches;
CREATE POLICY "anon_delete_weather_searches" ON weather_searches FOR DELETE
  TO anon, authenticated USING (true);
