import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { data, photos, musicSrc } = body;

    // 1. Insert into Supabase
    const { data: story, error: dbError } = await supabase
      .from('stories')
      .insert([
        {
          couple_names: data.coupleNames,
          headline: data.headline,
          tagline: data.tagline,
          date: data.date,
          met_story: data.metStory,
          caption1: data.caption1,
          caption2: data.caption2,
          caption3: data.caption3,
          love_note: data.loveNote,
          sign_off: data.signOff,
          song_title: data.songTitle,
          song_artist: data.songArtist,
          closing_poem: data.closingPoem,
          closing_from: data.closingFrom,
          photo1: photos.photo1,
          photo2: photos.photo2,
          photo3: photos.photo3,
          photo4: photos.photo4,
          photo5: photos.photo5,
          music_src: musicSrc,
          paid: true, // TEST MODE
        }
      ])
      .select('id')
      .single();

    if (dbError || !story) {
      console.error('Supabase Error:', dbError);
      return NextResponse.json({ error: 'Failed to save story' }, { status: 500 });
    }

    const storyId = story.id;

    // 2. Initialize Paystack Transaction (BYPASSED FOR TESTING)
    // const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
    //   method: 'POST',
    //   headers: {
    //     Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     email: 'customer@gfday.com',
    //     amount: 500 * 100,
    //     metadata: { story_id: storyId },
    //     callback_url: `${request.headers.get('origin')}/story/${storyId}`,
    //   }),
    // });
    // const paystackData = await paystackRes.json();
    // if (!paystackData.status) {
    //   return NextResponse.json({ error: 'Failed to initialize payment' }, { status: 500 });
    // }

    return NextResponse.json({ 
      authorizationUrl: `/story/${storyId}`, // Bypass paystack and go directly to story
      reference: 'test_mode'
    });

  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
