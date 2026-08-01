"use client";

import {
  useState, useRef, useCallback, useEffect,
  ChangeEvent,
} from "react";
import {
  motion, AnimatePresence,
  useInView, useScroll, useTransform,
  type MotionProps,
} from "framer-motion";
import YouTube, { YouTubeEvent, YouTubePlayer } from "react-youtube";
import { v4 as uuidv4 } from "uuid";

/* ============================================================
   TYPES
   ============================================================ */
export interface TemplateData {
  coupleNames: string;
  headline:    string;
  tagline:     string;
  date:        string;
  metStory:    string;
  caption1:    string;
  caption2:    string;
  caption3:    string;
  loveNote:    string;
  signOff:     string;
  songTitle:   string;
  songArtist:  string;
  closingPoem: string;
  closingFrom: string;
}

export interface Photos {
  photo1: string | null;
  photo2: string | null;
  photo3: string | null;
  photo4: string | null;
  photo5: string | null;
}

/* ============================================================
   CONSTANTS
   ============================================================ */
const PRESET_COLORS = [
  { label: "Rose",    value: "#C44B6A" },
  { label: "Blush",   value: "#D96B82" },
  { label: "Berry",   value: "#8C3A72" },
  { label: "Coral",   value: "#D9614E" },
  { label: "Plum",    value: "#A8587A" },
  { label: "Crimson", value: "#7B1F3E" },
  { label: "Sage",    value: "#4D7E68" },
  { label: "Navy",    value: "#314060" },
];

const DEFAULT_DATA: TemplateData = {
  coupleNames:  "You & Me",
  headline:     "For the one who\nmakes it all",
  tagline:      "Some people light up a room without trying. You light up my whole world.",
  date:         "August 1st · Girlfriend's Day",
  metStory:     "From the very first moment, something was different. The way you laughed, the way you saw the world — I knew this was the beginning of something I'd carry with me always.",
  caption1:     "Us, then.",
  caption2:     "That golden afternoon.",
  caption3:     "Still my favourite day.",
  loveNote:     "Every ordinary Tuesday with you feels like the best day of my life. Thank you for being patient, hilarious, brilliant, and impossibly lovely — all at once. I love every version of you.",
  signOff:      "yours, always",
  songTitle:    "Our Song",
  songArtist:   "Upload a track below",
  closingPoem:  "In all the noise of the world,\nyou are my quiet.\nIn all the ordinary days,\nyou are the extraordinary thing.\n\nHappy Girlfriend's Day.",
  closingFrom:  "With all my love ♡",
};

const WAVE_HEIGHTS = [
  28, 55, 40, 70, 35, 62, 48, 80, 38, 66, 30, 74,
  52, 42, 64, 28, 80, 48, 36, 70, 34, 58, 44, 72,
  32, 60, 44, 54, 78, 40,
];

const NAV_CHAPTERS = [
  { id: "s-cover",   label: "Opening"      },
  { id: "s-ch1",     label: "The Beginning" },
  { id: "s-ch2",     label: "Our Moments"   },
  { id: "s-ch3",     label: "Love Note"     },
  { id: "s-ch4",     label: "Our Song"      },
  { id: "s-closing", label: "Until Forever" },
];

const EDITOR_SECTIONS = [
  { id: "theme",   label: "Theme & Colour" },
  { id: "cover",   label: "Cover"          },
  { id: "ch1",     label: "Ch.1 — The Beginning" },
  { id: "ch2",     label: "Ch.2 — Our Moments"   },
  { id: "ch3",     label: "Ch.3 — Love Note"      },
  { id: "ch4",     label: "Ch.4 — Our Song"       },
  { id: "closing", label: "Closing"         },
];

/* ============================================================
   ANIMATION PRESETS
   ============================================================ */
const ease = [0.22, 1, 0.36, 1] as const;
const easeOut = [0.16, 1, 0.3, 1] as const;

/* Cinematic fade-up with blur */
const fadeUp = (delay = 0, y = 40): MotionProps => ({
  initial: { opacity: 0, y, filter: 'blur(4px)' },
  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 1.2, ease: easeOut, delay },
});

const fadeIn = (delay = 0): MotionProps => ({
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 1.0, ease, delay },
});

/* Photo reveal — clip from bottom */
const scaleReveal = (delay = 0): MotionProps => ({
  initial: { opacity: 0, scale: 0.88, y: 48, rotateX: 8 },
  whileInView: { opacity: 1, scale: 1, y: 0, rotateX: 0 },
  viewport: { once: true, amount: 0.08 },
  transition: { duration: 1.4, ease: easeOut, delay },
});

/* Slide in from the side */
const slideIn = (delay = 0, dir: 'left' | 'right' = 'left'): MotionProps => ({
  initial: { opacity: 0, x: dir === 'left' ? -60 : 60 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 1.1, ease: easeOut, delay },
});

/* Word-by-word text reveal helper */
function AnimatedWords({ text, className, delay = 0, as: Tag = 'p' }: {
  text: string;
  className?: string;
  delay?: number;
  as?: React.ElementType;
}) {
  const words = text.split(' ');
  const El = Tag as any;
  return (
    <El className={className} style={{ overflow: 'visible' }}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          style={{ display: 'inline-block', marginRight: '0.28em', willChange: 'transform, opacity' }}
          initial={{ opacity: 0, y: 22, filter: 'blur(3px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: easeOut, delay: delay + i * 0.06 }}
        >
          {word}
        </motion.span>
      ))}
    </El>
  );
}

/* ============================================================
   HELPERS
   ============================================================ */
function fmt(s: number) {
  if (!isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/* ============================================================
   INLINE SVG ICONS
   ============================================================ */
const ChevronIcon = () => (
  <svg className="section-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlayIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5.14v14l11-7-11-7z" />
  </svg>
);

const PauseIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

const VolIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
    <path d="M15.5 8.5a5 5 0 010 7" strokeLinecap="round" />
  </svg>
);

const MusicIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M9 18V5l12-2v13" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);

const FsIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M8 3H5a2 2 0 00-2 2v3M16 3h3a2 2 0 012 2v3M8 21H5a2 2 0 01-2-2v-3M16 21h3a2 2 0 002-2v-3" strokeLinecap="round" />
  </svg>
);

const XIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
  </svg>
);

/* ============================================================
   PHOTO SLOT — PREVIEW (animated, click to upload)
   ============================================================ */
function PreviewPhotoSlot({
  src, onUpload, style, sessionId, isViewMode
}: {
  src: string | null;
  onUpload: (url: string) => void;
  style?: React.CSSProperties;
  sessionId?: string;
  isViewMode?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', f);
      if (sessionId) formData.append('sessionId', sessionId);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) onUpload(data.url);
      else alert(data.error || 'Upload failed');
    } catch (err) {
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`preview-photo-slot${isViewMode ? ' view-mode' : ''}`}
      style={style}
      onClick={() => !isViewMode && ref.current?.click()}
      role={isViewMode ? undefined : "button"}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && ref.current?.click()}
      aria-label="Click to upload photo"
    >
      {loading ? (
        <div className="photo-empty"><span className="photo-empty-label">Uploading...</span></div>
      ) : src ? (
        <img src={src} alt="Memory" />
      ) : (
        <div className="photo-empty">
          <div className="photo-empty-frame">
            <span />
            <div className="photo-empty-plus" />
          </div>
          <span className="photo-empty-label">Add photo</span>
        </div>
      )}
      {!isViewMode && (
        <div className="photo-hover-overlay">
          <span className="photo-hover-label">Replace</span>
        </div>
      )}
      <input
        ref={ref} type="file" accept="image/*"
        style={{ display: "none" }} onChange={handleFile}
        onClick={(e) => { (e.target as HTMLInputElement).value = ""; }}
      />
    </div>
  );
}

/* ============================================================
   PHOTO SLOT — EDITOR
   ============================================================ */
function EditorPhotoSlot({ src, onUpload, sessionId }: { src: string | null; onUpload: (url: string) => void, sessionId?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', f);
      if (sessionId) formData.append('sessionId', sessionId);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) onUpload(data.url);
      else alert(data.error || 'Upload failed');
    } catch (err) {
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button className="photo-slot-btn" type="button" onClick={() => ref.current?.click()}>
      {loading ? (
        <div className="photo-slot-overlay" style={{ opacity: 1 }}><span className="photo-slot-overlay-text">...</span></div>
      ) : src ? (
        <>
          <img src={src} alt="" />
          <div className="photo-slot-overlay">
            <span className="photo-slot-overlay-text">Replace</span>
          </div>
        </>
      ) : (
        <div className="photo-slot-cross" />
      )}
      <input
        ref={ref} type="file" accept="image/*"
        style={{ display: "none" }} onChange={handleFile}
        onClick={(e) => { (e.target as HTMLInputElement).value = ""; }}
      />
    </button>
  );
}

/* ============================================================
   ANIMATED CHAPTER DIVIDER
   ============================================================ */
function ChapterDivider({ label }: { label: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div ref={ref} className="ch-divider">
      <motion.div
        className="ch-divider-line"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.7, ease }}
        style={{ transformOrigin: "left center" }}
      />
      <motion.span
        className="ch-divider-label"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.55 }}
      >
        {label}
      </motion.span>
      <motion.div
        className="ch-divider-line"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.7, ease, delay: 0.15 }}
        style={{ transformOrigin: "right center" }}
      />
    </div>
  );
}

/* ============================================================
   DOT NAVIGATOR
   ============================================================ */
function DotNav({
  activeChapter,
  visited,
  onDotClick,
}: {
  activeChapter: number;
  visited: Set<number>;
  onDotClick: (id: string) => void;
}) {
  const total = NAV_CHAPTERS.length;
  const fillPct = total > 1 ? (activeChapter / (total - 1)) * 100 : 0;

  return (
    <div className="dot-nav">
      <div className="dot-nav-track" />
      <motion.div
        className="dot-nav-fill"
        animate={{ height: `${fillPct}%` }}
        transition={{ duration: 0.6, ease }}
      />
      {NAV_CHAPTERS.map((ch, i) => (
        <div
          key={ch.id}
          className="dot-nav-item"
          data-active={i === activeChapter}
          data-visited={visited.has(i) && i !== activeChapter}
          onClick={() => onDotClick(ch.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onDotClick(ch.id)}
          aria-label={`Go to: ${ch.label}`}
        >
          <span className="dot-nav-label">{ch.label}</span>
          <motion.div
            className="dot-nav-dot"
            animate={
              i === activeChapter
                ? { scale: 1 }
                : {}
            }
          />
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   STORY TEMPLATE
   ============================================================ */
export interface StoryTemplateProps {
  data: TemplateData;
  photos: Photos;
  playing: boolean;
  musicSrc: string | null;
  musicName: string;
  volume: number;
  currentTime: number;
  duration: number;
  progressPct: number;
  litBars: number;
  onTogglePlay: () => void;
  onSeek: (e: React.MouseEvent<HTMLDivElement>) => void;
  onVolumeChange: (v: number) => void;
  onPhotoUpload: (key: keyof Photos, url: string) => void;
  previewRef?: React.RefObject<HTMLDivElement | null>;
  sessionId?: string;
  isViewMode?: boolean;
}

export function StoryTemplate(props: StoryTemplateProps) {
  const {
    data, photos, playing, musicSrc, musicName,
    volume, currentTime, duration, progressPct, litBars,
    onTogglePlay, onSeek, onVolumeChange, onPhotoUpload,
    previewRef, sessionId, isViewMode
  } = props;

  /* Active chapter tracking for dot nav */
  const [activeChapter, setActiveChapter] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(new Set([0]));

  useEffect(() => {
    const container = previewRef?.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = NAV_CHAPTERS.findIndex((c) => c.id === entry.target.id);
            if (idx !== -1) {
              setActiveChapter(idx);
              setVisited((v) => new Set([...v, idx]));
            }
          }
        });
      },
      { root: container, threshold: 0.4 }
    );

    NAV_CHAPTERS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [previewRef]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <DotNav
        activeChapter={activeChapter}
        visited={visited}
        onDotClick={scrollTo}
      />

      <div className="story-root">

        {/* ============================== COVER ============================== */}
        <section id="s-cover" className="chapter-cover">
          {/* Slanted bold decorative hearts on left and right */}
          <motion.div
            className="cover-side-heart left"
            aria-hidden
            initial={{ opacity: 0, scale: 0.8, rotate: -24 }}
            animate={{ opacity: 0.45, scale: 1, rotate: -24 }}
            transition={{ duration: 1.8, ease: easeOut, delay: 0.1 }}
          >
            <svg width="260" height="260" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.div>

          <motion.div
            className="cover-side-heart right"
            aria-hidden
            initial={{ opacity: 0, scale: 0.8, rotate: 24 }}
            animate={{ opacity: 0.45, scale: 1, rotate: 24 }}
            transition={{ duration: 1.8, ease: easeOut, delay: 0.1 }}
          >
            <svg width="260" height="260" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.div>

          {/* Accent lines flanking the date */}
          <motion.div
            className="cover-stamp"
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 1.1, ease: easeOut, delay: 0.3 }}
          >
            <span className="cover-stamp-line" />
            {data.date}
            <span className="cover-stamp-line" />
          </motion.div>

          {/* Headline — each word flies in */}
          <h1 className="cover-headline" style={{ overflow: 'visible' }}>
            {data.headline.split(/\s+/).map((word, i) => (
              <motion.span
                key={i}
                style={{ display: 'inline-block', marginRight: '0.22em' }}
                initial={{ opacity: 0, y: 60, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.1, ease: easeOut, delay: 0.6 + i * 0.14 }}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          {/* Tagline — graceful blur-up */}
          <motion.p
            className="cover-tagline"
            initial={{ opacity: 0, y: 30, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, ease: easeOut, delay: 1.0 }}
          >
            {data.tagline}
          </motion.p>

          {/* Names with slanted hearts on left and right */}
          <motion.div
            className="cover-names"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 1.5 }}
          >
            <span className="cover-heart left">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </span>
            <span className="cover-names-text">{data.coupleNames}</span>
            <span className="cover-heart right">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </span>
          </motion.div>

          {/* Scroll cue */}
          <motion.div
            className="cover-scroll-indicator"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.0, duration: 0.8 }}
          >
            <motion.div
              className="scroll-indicator-line"
              animate={{ height: [32, 60, 32] }}
              transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
            />
          </motion.div>
        </section>

        {/* ============================== CH 1 ============================== */}
        <ChapterDivider label="Chapter One" />

        <section id="s-ch1">
          <motion.span className="ch-eyebrow" {...slideIn(0, 'left')}>
            01 — The day we met
          </motion.span>
          <AnimatedWords text="Where it all began." className="ch-title" delay={0.1} as="h2" />
          <AnimatedWords text={data.metStory} className="ch-body" delay={0.2} />

          <div className="ch1-photos">
            <motion.div {...scaleReveal(0.15)} style={{ rotate: '-1.8deg', transformOrigin: 'center bottom' }}>
              <PreviewPhotoSlot
                src={photos.photo1}
                onUpload={(url) => onPhotoUpload("photo1", url)}
                sessionId={sessionId}
                isViewMode={isViewMode}
              />
            </motion.div>
            <motion.div {...scaleReveal(0.35)} style={{ rotate: '2.2deg', transformOrigin: 'center bottom' }}>
              <PreviewPhotoSlot
                src={photos.photo2}
                onUpload={(url) => onPhotoUpload("photo2", url)}
                sessionId={sessionId}
                isViewMode={isViewMode}
              />
            </motion.div>
          </div>
        </section>

        {/* ============================== CH 2 ============================== */}
        <ChapterDivider label="Chapter Two" />

        <section id="s-ch2">
          <motion.span className="ch-eyebrow" {...slideIn(0, 'right')}>
            02 — Our moments
          </motion.span>
          <AnimatedWords text="A thousand little memories." className="ch-title" delay={0.1} as="h2" />
          <motion.p className="ch-body" {...fadeUp(0.2)}>
            Every snapshot I keep coming back to. Every ordinary, extraordinary day.
          </motion.p>

          <div className="ch2-photos">
            {(["photo3", "photo4", "photo5"] as (keyof Photos)[]).map((k, i) => {
              const rotations = ['-2.5deg', '0deg', '2.5deg'];
              return (
                <motion.div key={k} {...scaleReveal(i * 0.18)} style={{ rotate: rotations[i], transformOrigin: 'center bottom' }}>
                  <PreviewPhotoSlot
                    src={photos[k]}
                    onUpload={(url) => onPhotoUpload(k, url)}
                    sessionId={sessionId}
                    isViewMode={isViewMode}
                  />
                  <motion.p
                    className="photo-caption"
                    {...fadeIn(i * 0.18 + 0.3)}
                  >
                    {[data.caption1, data.caption2, data.caption3][i]}
                  </motion.p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ============================== CH 3 ============================== */}
        <ChapterDivider label="Chapter Three" />

        <section id="s-ch3">
          <motion.span className="ch-eyebrow" {...slideIn(0, 'left')}>
            03 — A love note
          </motion.span>
          <AnimatedWords text="Words I mean more than anything." className="ch-title" delay={0.12} as="h2" />

          <motion.div
            className="love-note-card"
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 1.1, ease: easeOut, delay: 0.2 }}
          >
            <p className="love-note-text">{data.loveNote}</p>
            <p className="love-note-sig">— {data.signOff}</p>
          </motion.div>
        </section>

        {/* ============================== CH 4 ============================== */}
        <ChapterDivider label="Chapter Four" />

        <section id="s-ch4">
          <motion.span className="ch-eyebrow" {...slideIn(0, 'right')}>
            04 — Our song
          </motion.span>
          <AnimatedWords text="Play it. You'll know why." className="ch-title" delay={0.1} as="h2" />

          <motion.div
            className="song-card"
            initial={{ opacity: 0, y: 50, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 1.1, ease: easeOut, delay: 0.15 }}
          >
            <div className="song-glow" />

            {musicSrc ? (
              <>
                <div>
                  <span className="song-tag">Now Playing</span>
                  <p className="song-title">{musicName || data.songTitle}</p>
                  <p className="song-artist">{data.songArtist}</p>
                </div>

                {/* Animated waveform */}
                <div className="song-waveform">
                  {WAVE_HEIGHTS.map((h, i) => (
                    <div
                      key={i}
                      className={`wave-bar${i < litBars ? " lit" : ""}${playing ? " playing" : ""}`}
                      style={{
                        height: `${h}%`,
                        "--wave-dur": `${0.6 + (i % 5) * 0.08}s`,
                        "--wave-delay": `${(i * 0.04) % 0.4}s`,
                      } as React.CSSProperties}
                    />
                  ))}
                </div>

                <div className="song-controls">
                  <button className="song-play" onClick={onTogglePlay} aria-label={playing ? "Pause" : "Play"}>
                    {playing ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
                  </button>
                  <div className="song-timeline">
                    <div
                      className="song-track" onClick={onSeek}
                      role="progressbar" aria-valuenow={progressPct}
                    >
                      <div className="song-track-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                    <div className="song-times">
                      <span>{fmt(currentTime)}</span>
                      <span>{fmt(duration)}</span>
                    </div>
                  </div>
                </div>

                <div className="song-vol-row">
                  <span className="song-vol-icon"><VolIcon size={14} /></span>
                  <input
                    className="song-vol-slider"
                    type="range" min={0} max={1} step={0.01}
                    value={volume}
                    onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                    aria-label="Volume"
                  />
                </div>
              </>
            ) : (
              <p className="song-no-music">
                Upload a song in the editor
                <br />
                and it will play right here.
              </p>
            )}
          </motion.div>
        </section>

        {/* ============================== CLOSING ============================== */}
        <ChapterDivider label="Finally" />

        <section id="s-closing" className="chapter-closing">
          <motion.span className="ch-eyebrow" {...slideIn(0, 'left')}>
            05 — Until forever
          </motion.span>
          <AnimatedWords text="The end. And the beginning." className="ch-title" delay={0.12} as="h2" />

          <div style={{ marginTop: 36, textAlign: "center" }}>
            <motion.p className="closing-poem" {...fadeUp(0.2, 24)}>
              {data.closingPoem}
            </motion.p>

            <motion.div
              className="closing-ornament"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <motion.div
                className="closing-ornament-line"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: 0.7, duration: 0.8, ease }}
                style={{ transformOrigin: "right center" }}
              />
              <span className="closing-ornament-heart">♡</span>
              <motion.div
                className="closing-ornament-line"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: 0.7, duration: 0.8, ease }}
                style={{ transformOrigin: "left center" }}
              />
            </motion.div>

            <motion.p className="closing-from" {...fadeIn(1.0)}>
              {data.closingFrom}
            </motion.p>
          </div>
        </section>

      </div>
    </>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function GFDayPage() {
  const [data,         setData]         = useState<TemplateData>(DEFAULT_DATA);
  const [photos, setPhotos] = useState<Photos>({
    photo1: null,
    photo2: null,
    photo3: null,
    photo4: null,
    photo5: null,
  });
  const [accent,       setAccent]       = useState("#C44B6A");
  const [openSection,  setOpenSection]  = useState<string | null>("cover");
  const [fullscreen,   setFullscreen]   = useState(false);
  const [checkingOut,  setCheckingOut]  = useState(false);
  const [sessionId]    = useState(() => uuidv4());

  /* Music */
  const [musicSrc,    setMusicSrc]    = useState<string | null>(null);
  const [musicName,   setMusicName]   = useState("");
  const [playing,     setPlaying]     = useState(false);
  const [volume,      setVolume]      = useState(0.55);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration,    setDuration]    = useState(0);

  const ytPlayerRef  = useRef<YouTubePlayer | null>(null);
  const audioRef     = useRef<HTMLAudioElement | null>(null);
  const rafRef       = useRef<number | null>(null);
  const previewRef   = useRef<HTMLDivElement>(null);
  const musicFileRef = useRef<HTMLInputElement>(null);
  
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [musicTab, setMusicTab] = useState<"youtube" | "file">("youtube");

  const isYouTube = musicSrc && musicSrc.length === 11 && !musicSrc.includes('/');

  /* Accent CSS var */
  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accent);
  }, [accent]);

  /* Volume */
  useEffect(() => {
    if (isYouTube && ytPlayerRef.current) ytPlayerRef.current.setVolume(volume * 100);
    else if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, isYouTube]);

  /* Tick RAF */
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

  /* Play / Pause */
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

  /* Auto-play when local music loads */
  useEffect(() => {
    if (!musicSrc || isYouTube || !audioRef.current) return;
    audioRef.current.load();
    const onMeta = () => {
      setDuration(audioRef.current?.duration || 0);
      audioRef.current?.play()
        .then(() => {
          setPlaying(true);
          rafRef.current = requestAnimationFrame(tick);
        })
        .catch(() => {});
    };
    audioRef.current.addEventListener("loadedmetadata", onMeta);
    return () => audioRef.current?.removeEventListener("loadedmetadata", onMeta);
  }, [musicSrc, isYouTube, tick]);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const removeMusic = () => {
    if (isYouTube && ytPlayerRef.current) ytPlayerRef.current.pauseVideo();
    else if (audioRef.current) audioRef.current.pause();
    
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setMusicSrc(null); setMusicName("");
    setPlaying(false); setCurrentTime(0); setDuration(0);
    ytPlayerRef.current = null;
  };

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

  const handleMusicUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadingMusic(true);
    try {
      const formData = new FormData();
      formData.append('file', f);
      formData.append('sessionId', sessionId);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        setMusicSrc(data.url);
        setMusicName(f.name.replace(/\.[^/.]+$/, ""));
        setPlaying(false);
        setCurrentTime(0);
      } else {
        alert(data.error || 'Upload failed');
      }
    } catch (err) {
      alert('Upload failed');
    } finally {
      setUploadingMusic(false);
    }
  };

  /* Derived */
  const progressPct = duration ? (currentTime / duration) * 100 : 0;
  const litBars     = Math.floor((progressPct / 100) * WAVE_HEIGHTS.length);

  const set = (f: keyof TemplateData) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setData((p) => ({ ...p, [f]: e.target.value }));

  const setPhoto = (k: keyof Photos, url: string) =>
    setPhotos((p) => ({ ...p, [k]: url }));

  const toggle = (id: string) => setOpenSection((p) => p === id ? null : id);

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, photos, musicSrc })
      });
      const json = await res.json();
      if (json.authorizationUrl) {
        window.location.href = json.authorizationUrl;
      } else {
        alert(json.error || 'Checkout failed');
        setCheckingOut(false);
      }
    } catch (e) {
      alert('Checkout error');
      setCheckingOut(false);
    }
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* Shared story props */
  const storyProps: StoryTemplateProps = {
    data, photos, playing, musicSrc, musicName,
    volume, currentTime, duration, progressPct, litBars,
    onTogglePlay: togglePlay,
    onSeek: handleSeek,
    onVolumeChange: setVolume,
    onPhotoUpload: setPhoto,
    previewRef,
  };

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <>
      {musicSrc && isYouTube && (
        <div style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
          <YouTube
            videoId={musicSrc}
            opts={{ height: '0', width: '0', playerVars: { autoplay: 1, controls: 0 } }}
            onReady={async (e: YouTubeEvent) => {
              ytPlayerRef.current = e.target;
              try {
                const dur = await e.target.getDuration();
                setDuration(dur);
              } catch (e) {}
              e.target.setVolume(volume * 100);
              e.target.playVideo();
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

      {/* Fullscreen */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            className="fullscreen-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <button
              className="fullscreen-exit"
              onClick={() => setFullscreen(false)}
              id="btn-exit-fullscreen"
              aria-label="Exit fullscreen"
            >
              <XIcon /> Exit Preview
            </button>
            <StoryTemplate {...storyProps} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Two-panel shell */}
      <div className="app-shell">

        {/* =================== EDITOR =================== */}
        <aside className="editor-panel" aria-label="Template editor">
          <div className="editor-header">
            <div className="editor-wordmark">
              <span className="editor-wordmark-text">Sweetheart Studio</span>
              <span className="editor-wordmark-badge">GF Day</span>
            </div>
            <p className="editor-sub">Template Editor</p>
          </div>

          <div className="editor-scroll">
            {EDITOR_SECTIONS.map((sec, idx) => (
              <div className="editor-section" key={sec.id}>
                <button
                  className="section-trigger"
                  onClick={() => toggle(sec.id)}
                  data-active={openSection === sec.id}
                  aria-expanded={openSection === sec.id}
                  id={`sect-${sec.id}`}
                >
                  <div className="section-trigger-left">
                    <span className="section-num">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="section-trigger-title">{sec.label}</span>
                  </div>
                  <ChevronIcon />
                </button>

                <AnimatePresence initial={false}>
                  {openSection === sec.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      <div className="section-body">

                        {/* THEME */}
                        {sec.id === "theme" && (
                          <>
                            <div>
                              <span className="field-label">Presets</span>
                              <div className="swatch-row">
                                {PRESET_COLORS.map((c) => (
                                  <button
                                    key={c.value}
                                    className={`swatch${accent === c.value ? " active" : ""}`}
                                    style={{ background: c.value }}
                                    onClick={() => setAccent(c.value)}
                                    title={c.label}
                                    aria-label={`Colour: ${c.label}`}
                                    id={`swatch-${c.label.toLowerCase()}`}
                                  />
                                ))}
                              </div>
                            </div>
                            <div>
                              <span className="field-label">Custom</span>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <input
                                  type="color" className="color-custom-input"
                                  value={accent}
                                  onChange={(e) => setAccent(e.target.value)}
                                  id="color-custom"
                                  aria-label="Custom accent colour"
                                />
                                <span className="color-hex">{accent.toUpperCase()}</span>
                              </div>
                            </div>
                          </>
                        )}

                        {/* COVER */}
                        {sec.id === "cover" && (
                          <>
                            <div>
                              <label className="field-label" htmlFor="inp-names">Names</label>
                              <input id="inp-names" className="text-input" value={data.coupleNames} onChange={set("coupleNames")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="You & Her name" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-headline">Headline</label>
                              <textarea id="inp-headline" className="text-input" rows={2} value={data.headline} onChange={set("headline")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="Two-line headline…" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-tagline">Tagline</label>
                              <textarea id="inp-tagline" className="text-input" rows={2} value={data.tagline} onChange={set("tagline")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="One beautiful line…" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-date">Date</label>
                              <input id="inp-date" className="text-input" value={data.date} onChange={set("date")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="August 1st · Girlfriend's Day" />
                            </div>
                          </>
                        )}

                        {/* CH1 */}
                        {sec.id === "ch1" && (
                          <>
                            <div>
                              <label className="field-label" htmlFor="inp-met">Your Story</label>
                              <textarea id="inp-met" className="text-input" rows={4} value={data.metStory} onChange={set("metStory")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="How did you meet…" />
                            </div>
                            <div>
                              <span className="field-label">Photos</span>
                              <div className="photo-slots-grid">
                                <EditorPhotoSlot src={photos.photo1} onUpload={(u) => setPhoto("photo1", u)} sessionId={sessionId} />
                                <EditorPhotoSlot src={photos.photo2} onUpload={(u) => setPhoto("photo2", u)} sessionId={sessionId} />
                              </div>
                            </div>
                          </>
                        )}

                        {/* CH2 */}
                        {sec.id === "ch2" && (
                          <>
                            <div>
                              <span className="field-label">Moment Photos</span>
                              <div className="photo-slots-grid three">
                                <EditorPhotoSlot src={photos.photo3} onUpload={(u) => setPhoto("photo3", u)} sessionId={sessionId} />
                                <EditorPhotoSlot src={photos.photo4} onUpload={(u) => setPhoto("photo4", u)} sessionId={sessionId} />
                                <EditorPhotoSlot src={photos.photo5} onUpload={(u) => setPhoto("photo5", u)} sessionId={sessionId} />
                              </div>
                            </div>
                            {(["caption1", "caption2", "caption3"] as const).map((k, i) => (
                              <div key={k}>
                                <label className="field-label" htmlFor={`inp-${k}`}>Caption {i + 1}</label>
                                <input id={`inp-${k}`} className="text-input" value={data[k]} onChange={set(k)} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="A sweet caption…" />
                              </div>
                            ))}
                          </>
                        )}

                        {/* CH3 */}
                        {sec.id === "ch3" && (
                          <>
                            <div>
                              <label className="field-label" htmlFor="inp-note">The Note</label>
                              <textarea id="inp-note" className="text-input" rows={5} value={data.loveNote} onChange={set("loveNote")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="Write from the heart…" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-signoff">Sign-off</label>
                              <input id="inp-signoff" className="text-input" value={data.signOff} onChange={set("signOff")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="yours, always" />
                            </div>
                          </>
                        )}

                        {/* CH4: MUSIC */}
                        {sec.id === "ch4" && (
                          <>
                            {!musicSrc ? (
                              <div className="music-youtube-input" style={{ background: '#f6f5f3', padding: '16px', borderRadius: '12px', border: '1px dashed var(--ink-ghost)', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', justifyContent: 'center' }}>
                                  <button onClick={() => setMusicTab("youtube")} style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', background: musicTab === 'youtube' ? 'var(--ink)' : 'transparent', color: musicTab === 'youtube' ? 'white' : 'var(--ink)' }}>YouTube</button>
                                  <button onClick={() => setMusicTab("file")} style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', background: musicTab === 'file' ? 'var(--ink)' : 'transparent', color: musicTab === 'file' ? 'white' : 'var(--ink)' }}>Upload File</button>
                                </div>
                                {musicTab === "youtube" && (
                                  <>
                                    <input
                                      id="inp-yt" className="text-input"
                                      placeholder="Paste YouTube or YT Music URL..."
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          const val = e.currentTarget.value;
                                          const match = val.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]{11})/);
                                          if (match) {
                                            setMusicSrc(match[1]);
                                            setMusicName("YouTube Track");
                                          } else {
                                            alert("Invalid YouTube URL");
                                          }
                                        }
                                      }}
                                    />
                                    <p style={{ fontSize: '11px', color: 'var(--ink-ghost)', marginTop: '8px' }}>Press Enter to load the song</p>
                                  </>
                                )}
                                {musicTab === "file" && (
                                  <>
                                    <button
                                      onClick={() => musicFileRef.current?.click()}
                                      disabled={uploadingMusic}
                                      style={{ padding: '8px 16px', borderRadius: '8px', background: 'var(--ink-faint)', color: 'var(--ink)', fontSize: '14px', width: '100%' }}
                                    >
                                      {uploadingMusic ? 'Uploading...' : 'Choose MP3 File'}
                                    </button>
                                    <input
                                      ref={musicFileRef} type="file" accept="audio/*"
                                      style={{ display: "none" }} onChange={handleMusicUpload}
                                    />
                                  </>
                                )}
                              </div>
                            ) : (
                              <div className="music-loaded">
                                <div className="music-loaded-row">
                                  <div className={`music-vinyl${playing ? " spinning" : ""}`} />
                                  <div className="music-info">
                                    <p className="music-track-name">{musicName}</p>
                                    <p className="music-track-status">
                                      {playing ? "Playing across the story" : "Paused"}
                                    </p>
                                  </div>
                                  <button
                                    className="music-play-btn"
                                    onClick={togglePlay}
                                    aria-label={playing ? "Pause" : "Play"}
                                    id="editor-play"
                                  >
                                    {playing ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                                  </button>
                                </div>
                                <div className="music-time-row">
                                  <span className="music-timestamp">{fmt(currentTime)}</span>
                                  <div className="music-progress-track" onClick={handleSeek}>
                                    <div className="music-progress-fill" style={{ width: `${progressPct}%` }} />
                                  </div>
                                  <span className="music-timestamp">{fmt(duration)}</span>
                                </div>
                                <div className="music-vol-row">
                                  <span className="music-vol-icon"><VolIcon /></span>
                                  <input
                                    className="music-vol-slider"
                                    type="range" min={0} max={1} step={0.01}
                                    value={volume}
                                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                                    aria-label="Volume" id="editor-volume"
                                  />
                                </div>
                                <button className="music-remove" onClick={removeMusic} id="music-remove">
                                  Remove track
                                </button>
                              </div>
                            )}
                            <div>
                              <label className="field-label" htmlFor="inp-song-title">Display Name</label>
                              <input id="inp-song-title" className="text-input" value={data.songTitle} onChange={set("songTitle")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="Our Song" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-song-artist">Artist</label>
                              <input id="inp-song-artist" className="text-input" value={data.songArtist} onChange={set("songArtist")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="Artist name…" />
                            </div>
                          </>
                        )}

                        {/* CLOSING */}
                        {sec.id === "closing" && (
                          <>
                            <div>
                              <label className="field-label" htmlFor="inp-poem">Poem / Message</label>
                              <textarea id="inp-poem" className="text-input" rows={7} value={data.closingPoem} onChange={set("closingPoem")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="A poem, a quote, or your own words…" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-closing-from">Closing Line</label>
                              <input id="inp-closing-from" className="text-input" value={data.closingFrom} onChange={set("closingFrom")} onFocus={() => scrollTo(`s-${sec.id}`)} placeholder="With all my love ♡" />
                            </div>
                          </>
                        )}

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <div className="editor-footer" style={{ display: 'flex', gap: '12px' }}>
            <button
              className="preview-cta-btn"
              onClick={() => setFullscreen(true)}
              style={{ flex: 1, background: 'transparent', border: '1px solid var(--ed-border-hi)', color: 'var(--ed-text)' }}
              id="btn-fullscreen"
              aria-label="Fullscreen preview"
            >
              <FsIcon />
              Preview
            </button>
            <button
              className="preview-cta-btn"
              style={{ flex: 2 }}
              onClick={handleCheckout}
              disabled={checkingOut}
            >
              {checkingOut ? 'Processing...' : 'Finish (Test Mode)'}
            </button>
          </div>
        </aside>

        {/* =================== PREVIEW =================== */}
        <main
          className="preview-panel"
          ref={previewRef}
          aria-label="Story preview"
        >
          <div className="preview-toolbar">
            <span className="toolbar-live-pill">
              <span className="toolbar-live-dot" />
              Live Preview
            </span>
            <div className="toolbar-actions">
              {musicSrc && (
                <button
                  className="toolbar-btn"
                  onClick={togglePlay}
                  id="preview-play"
                  aria-label={playing ? "Pause music" : "Play music"}
                >
                  {playing ? <PauseIcon size={11} /> : <PlayIcon size={11} />}
                  {playing ? "Pause" : "Play"}
                </button>
              )}
              <button
                className="toolbar-btn dark"
                onClick={() => setFullscreen(true)}
                id="preview-fullscreen"
                aria-label="Open fullscreen"
              >
                <FsIcon /> Fullscreen
              </button>
            </div>
          </div>

          <StoryTemplate {...storyProps} />
        </main>
      </div>

      <AnimatePresence>
        {musicSrc && (
          <motion.button
            className="floating-play-btn"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            onClick={togglePlay}
            aria-label={playing ? "Pause global music" : "Play global music"}
          >
            {playing ? <PauseIcon size={24} /> : <PlayIcon size={24} />}
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
