import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import StoryClient from './StoryClient';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  // Fetch story server-side
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  const { id } = await params;

  const { data, error } = await supabase
    .from('stories')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) {
    return notFound();
  }

  const templateData = {
    coupleNames: data.couple_names || '',
    headline: data.headline || '',
    tagline: data.tagline || '',
    date: data.date || '',
    metStory: data.met_story || '',
    caption1: data.caption1 || '',
    caption2: data.caption2 || '',
    caption3: data.caption3 || '',
    loveNote: data.love_note || '',
    signOff: data.sign_off || '',
    songTitle: data.song_title || '',
    songArtist: data.song_artist || '',
    closingPoem: data.closing_poem || '',
    closingFrom: data.closing_from || '',
  };

  const photos = {
    photo1: data.photo1 || null,
    photo2: data.photo2 || null,
    photo3: data.photo3 || null,
    photo4: data.photo4 || null,
    photo5: data.photo5 || null,
  };

  const musicSrc = data.music_src || null;

  return (
    <StoryClient 
      templateData={templateData} 
      photos={photos} 
      musicSrc={musicSrc} 
      paid={data.paid} 
    />
  );
}
