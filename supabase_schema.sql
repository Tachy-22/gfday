-- Run this in your Supabase SQL Editor

CREATE TABLE public.stories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  
  -- Template Data
  couple_names text,
  headline text,
  tagline text,
  date text,
  met_story text,
  caption1 text,
  caption2 text,
  caption3 text,
  love_note text,
  sign_off text,
  song_title text,
  song_artist text,
  closing_poem text,
  closing_from text,
  
  -- Photos (Cloudinary URLs)
  photo1 text,
  photo2 text,
  photo3 text,
  photo4 text,
  photo5 text,
  
  -- Music (YouTube ID)
  music_src text,
  
  -- Payment Status
  paid boolean DEFAULT false NOT NULL,
  paystack_reference text
);

-- Allow public read access to paid stories
CREATE POLICY "Public profiles are viewable by everyone."
  ON public.stories FOR SELECT
  USING ( paid = true );

-- Allow insertion of new stories (initially unpaid)
CREATE POLICY "Anyone can insert a story."
  ON public.stories FOR INSERT
  WITH CHECK ( true );
