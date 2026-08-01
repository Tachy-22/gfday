"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import YouTube, { YouTubeEvent, YouTubePlayer } from "react-youtube";
import { StoryTemplate, TemplateData, Photos } from "@/app/page";

interface StoryClientProps {
  templateData: TemplateData;
  photos: Photos;
  musicSrc: string | null;
  paid: boolean;
}

export default function StoryClient({ templateData, photos, musicSrc, paid }: StoryClientProps) {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const ytPlayerRef = useRef<YouTubePlayer | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const isYouTube = musicSrc && musicSrc.length === 11 && !musicSrc.includes('/');

  useEffect(() => {
    if (isYouTube && ytPlayerRef.current) ytPlayerRef.current.setVolume(volume * 100);
    else if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, isYouTube]);

  const tick = useCallback(async () => {
    if (isYouTube) {
      if (!ytPlayerRef.current) return;
      try {
        const t = await ytPlayerRef.current.getCurrentTime();
        setCurrentTime(t || 0);
      } catch (e) {}
    } else {
      if (!audioRef.current) return;
      setCurrentTime(audioRef.current.currentTime || 0);
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [isYouTube]);

  const togglePlay = useCallback(() => {
    if (!musicSrc) return;
    if (isYouTube) {
      if (!ytPlayerRef.current) return;
      if (playing) ytPlayerRef.current.pauseVideo();
      else ytPlayerRef.current.playVideo();
    } else {
      if (!audioRef.current) return;
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      } else {
        audioRef.current.play();
        setPlaying(true);
        rafRef.current = requestAnimationFrame(tick);
      }
    }
  }, [playing, musicSrc, isYouTube, tick]);

  useEffect(() => {
    if (!musicSrc || isYouTube || !audioRef.current) return;
    audioRef.current.load();
    const onMeta = () => {
      setDuration(audioRef.current?.duration || 0);
      // Don't auto-play on this view to respect browser policies until user interaction,
      // but we can try.
      audioRef.current?.play()
        .then(() => {
          setPlaying(true);
          rafRef.current = requestAnimationFrame(tick);
        })
        .catch(() => {}); // Auto-play prevented
    };
    audioRef.current.addEventListener("loadedmetadata", onMeta);
    return () => audioRef.current?.removeEventListener("loadedmetadata", onMeta);
  }, [musicSrc, isYouTube, tick]);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    const newTime = ((e.clientX - r.left) / r.width) * duration;
    
    if (isYouTube && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo(newTime, true);
    } else if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
    setCurrentTime(newTime);
  };

  const progressPct = duration ? (currentTime / duration) * 100 : 0;
  const WAVE_HEIGHTS = [
    12, 18, 14, 22, 10, 16, 24, 20, 14, 26, 18, 22, 16, 12, 18,
    14, 20, 16, 24, 22, 14, 18, 12, 26, 20, 16, 18, 14, 22, 16,
    12, 24, 20, 18, 14, 22, 16, 26, 18, 14, 12, 20, 16, 24, 22,
    14, 18, 12, 26, 20, 16, 18, 14, 22, 16
  ];
  const litBars = Math.floor((progressPct / 100) * WAVE_HEIGHTS.length);

  return (
    <>
      {musicSrc && isYouTube && (
        <div style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
          <YouTube
            videoId={musicSrc}
            opts={{ height: "0", width: "0", playerVars: { autoplay: 0, controls: 0 } }}
            onReady={async (e: YouTubeEvent) => {
              ytPlayerRef.current = e.target;
              try {
                const dur = await e.target.getDuration();
                setDuration(dur);
              } catch (e) {}
              e.target.setVolume(volume * 100);
            }}
            onPlay={() => {
              setPlaying(true);
              if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
            }}
            onPause={() => setPlaying(false)}
            onEnd={(e: YouTubeEvent) => e.target.playVideo()}
          />
        </div>
      )}
      {musicSrc && !isYouTube && (
        <audio ref={audioRef} src={musicSrc} loop preload="metadata" />
      )}
      
      {!paid && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, width: '100%', padding: '12px', 
          background: 'var(--accent)', color: 'white', textAlign: 'center', 
          zIndex: 9999, fontWeight: 500, fontSize: '14px' 
        }}>
          Preview Mode — This story is unpaid and cannot be shared publicly.
        </div>
      )}

      <div ref={previewRef} className="preview-panel" style={{ width: '100vw', height: '100vh', overflow: 'auto' }}>
        <StoryTemplate
          data={templateData}
          photos={photos}
          playing={playing}
          musicSrc={musicSrc}
          musicName={templateData.songTitle || 'Our Song'}
          volume={volume}
          currentTime={currentTime}
          duration={duration}
          progressPct={progressPct}
          litBars={litBars}
          onTogglePlay={togglePlay}
          onSeek={handleSeek}
          onVolumeChange={setVolume}
          onPhotoUpload={() => {}} // Disabled on view mode
          isViewMode={true}
          previewRef={previewRef}
        />
      </div>

      {/* Floating play/pause — only shows when music is present */}
      <AnimatePresence>
        {musicSrc && (
          <motion.button
            className="floating-play-btn"
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 20 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 1.5 }}
            onClick={togglePlay}
            aria-label={playing ? 'Pause music' : 'Play music'}
          >
            {playing ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1.5" />
                <rect x="14" y="4" width="4" height="16" rx="1.5" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            )}
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
