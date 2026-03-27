import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  interpolate,
  spring,
  useVideoConfig,
  Audio,
  staticFile,
} from "remotion";

const COLORS = {
  bg: "#141414",
  bgLight: "#1F1F1F",
  card: "#1A1A1A",
  gold: "#C49A3C",
  goldLight: "#D4B06A",
  text: "#F2F2F2",
  textMuted: "#A0A0A0",
  red: "#E5484D",
  green: "#22C55E",
  warning: "#F5A623",
  blue: "#3B82F6",
  border: "#2A2A2A",
};

const fontInter: React.CSSProperties = {
  fontFamily: "'Inter', sans-serif",
};

const GoogleFonts: React.FC = () => (
  <style>
    {`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');`}
  </style>
);

// ─── Logo Component ───
const Logo: React.FC<{ size?: number }> = ({ size = 1 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 * size }}>
    <div
      style={{
        width: 48 * size,
        height: 48 * size,
        borderRadius: 12 * size,
        background: COLORS.bg,
        border: `2px solid ${COLORS.gold}`,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        ...fontInter,
        fontWeight: 800,
        fontSize: 28 * size,
        color: COLORS.gold,
      }}
    >
      D
    </div>
    <div style={{ ...fontInter, fontWeight: 700, fontSize: 28 * size, color: COLORS.text }}>
      Dictée<span style={{ color: COLORS.gold }}>Pro</span>
    </div>
  </div>
);

// ─── Scene 1: Intro Title (0–120 frames, 4s) ───
const IntroTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const logoScale = spring({ frame, fps, from: 0.8, to: 1, durationInFrames: 25 });

  const titleOpacity = interpolate(frame, [25, 45], [0, 1], { extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [25, 45], [30, 0], { extrapolateRight: "clamp" });

  const badgeOpacity = interpolate(frame, [50, 65], [0, 1], { extrapolateRight: "clamp" });

  const subtitleOpacity = interpolate(frame, [65, 80], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${COLORS.bgLight} 0%, ${COLORS.bg} 70%)`,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 35,
      }}
    >
      {/* Logo */}
      <div style={{ opacity: logoOpacity, transform: `scale(${logoScale})` }}>
        <Logo size={1.2} />
      </div>

      {/* Title */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            ...fontInter,
            fontWeight: 800,
            fontSize: 64,
            color: COLORS.text,
            lineHeight: 1.3,
          }}
        >
          Dictée
        </div>
        <div
          style={{
            ...fontInter,
            fontWeight: 800,
            fontSize: 64,
            background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.goldLight})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            lineHeight: 1.3,
          }}
        >
          Chargé de Communication
        </div>
      </div>

      {/* Badge */}
      <div
        style={{
          opacity: badgeOpacity,
          display: "flex",
          gap: 20,
        }}
      >
        <div
          style={{
            ...fontInter,
            fontSize: 18,
            fontWeight: 600,
            color: COLORS.gold,
            background: `${COLORS.gold}15`,
            border: `1px solid ${COLORS.gold}30`,
            padding: "10px 24px",
            borderRadius: 12,
          }}
        >
          📢 Communication & Médias
        </div>
        <div
          style={{
            ...fontInter,
            fontSize: 18,
            fontWeight: 600,
            color: COLORS.text,
            background: `${COLORS.border}`,
            padding: "10px 24px",
            borderRadius: 12,
          }}
        >
          📝 54 mots
        </div>
      </div>

      {/* Subtitle */}
      <div
        style={{
          ...fontInter,
          fontSize: 22,
          color: COLORS.textMuted,
          opacity: subtitleOpacity,
          textAlign: "center",
        }}
      >
        Écoutez attentivement et recopiez la dictée
      </div>
    </AbsoluteFill>
  );
};

// ─── Dictation Scene (plays audio + shows UI) ───
const DictationScene: React.FC<{
  audioFile: string;
  passNumber: number;
  totalPasses: number;
  audioDurationSec: number;
  label: string;
}> = ({ audioFile, passNumber, totalPasses, audioDurationSec, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  // Audio progress
  const audioDurationFrames = Math.ceil(audioDurationSec * fps);
  const audioProgress = interpolate(frame, [0, audioDurationFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const isPlaying = frame < audioDurationFrames;

  // Timer
  const currentTimeSec = Math.min(frame / fps, audioDurationSec);
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Waveform bars
  const bars = Array.from({ length: 40 }, (_, i) => 0.3 + 0.7 * Math.abs(Math.sin(i * 0.7)));

  // Pause indicator (after audio ends)
  const showPause = !isPlaying;
  const pausePulse = Math.sin(frame * 0.1) * 0.3 + 0.7;

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 0,
        opacity: fadeIn,
      }}
    >
      <Audio src={staticFile(audioFile)} />

      {/* Top bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "25px 50px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <Logo size={0.8} />
        <div style={{ display: "flex", gap: 15, alignItems: "center" }}>
          <div
            style={{
              ...fontInter,
              fontSize: 16,
              color: COLORS.textMuted,
            }}
          >
            Dictée Chargé de Communication
          </div>
        </div>
      </div>

      {/* Main content */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 40,
          width: 1200,
        }}
      >
        {/* Pass indicator */}
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {Array.from({ length: totalPasses }, (_, i) => (
            <div
              key={i}
              style={{
                width: i === passNumber - 1 ? 50 : 12,
                height: 12,
                borderRadius: 6,
                background: i < passNumber ? COLORS.gold : COLORS.border,
                opacity: i === passNumber - 1 ? 1 : 0.5,
                transition: "all 0.3s",
              }}
            />
          ))}
        </div>

        {/* Lecture label */}
        <div
          style={{
            ...fontInter,
            fontWeight: 700,
            fontSize: 36,
            color: COLORS.text,
          }}
        >
          {label}
        </div>

        {/* Audio player card */}
        <div
          style={{
            background: COLORS.card,
            border: `1px solid ${isPlaying ? COLORS.gold + "50" : COLORS.border}`,
            borderRadius: 24,
            padding: "40px 50px",
            width: "100%",
            boxShadow: isPlaying ? `0 0 40px ${COLORS.gold}15` : "none",
          }}
        >
          {/* Play button + waveform */}
          <div style={{ display: "flex", alignItems: "center", gap: 25, marginBottom: 25 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: isPlaying ? COLORS.gold : COLORS.border,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: 24,
                color: isPlaying ? COLORS.bg : COLORS.textMuted,
                flexShrink: 0,
              }}
            >
              {isPlaying ? "⏸" : "▶"}
            </div>

            {/* Waveform */}
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 3, height: 50 }}>
              {bars.map((h, i) => {
                const barProgress = (i / bars.length) * 100;
                const isPast = barProgress < audioProgress;
                const barHeight = isPlaying
                  ? h * 45 * (0.4 + 0.6 * Math.abs(Math.sin(frame * 0.15 + i * 0.8)))
                  : h * 20;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: Math.max(4, barHeight),
                      background: isPast ? COLORS.gold : COLORS.border,
                      borderRadius: 2,
                      opacity: isPast ? 0.9 : 0.3,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Progress bar */}
          <div
            style={{
              height: 6,
              background: COLORS.border,
              borderRadius: 3,
              overflow: "hidden",
              marginBottom: 15,
            }}
          >
            <div
              style={{
                width: `${audioProgress}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
                borderRadius: 3,
              }}
            />
          </div>

          {/* Time */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              ...fontInter,
              fontSize: 16,
              color: COLORS.textMuted,
            }}
          >
            <span>{formatTime(currentTimeSec)}</span>
            <span>{formatTime(audioDurationSec)}</span>
          </div>
        </div>

        {/* Status text */}
        <div
          style={{
            ...fontInter,
            fontSize: 22,
            color: isPlaying ? COLORS.gold : COLORS.textMuted,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: showPause ? pausePulse : 1,
          }}
        >
          {isPlaying ? (
            <>
              <span style={{ fontSize: 14 }}>✏️</span>
              Écrivez ce que vous entendez
            </>
          ) : (
            <>
              <span style={{ fontSize: 14 }}>✏️</span>
              Écrivez ce que vous avez entendu
            </>
          )}
        </div>
      </div>

      {/* Bottom info */}
      <div
        style={{
          position: "absolute",
          bottom: 30,
          ...fontInter,
          fontSize: 16,
          color: COLORS.textMuted,
          opacity: 0.5,
        }}
      >
        dictee-pro.fr
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene: Correction / Text Display ───
const CorrectionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: "clamp" });

  const fullText =
    "Le patient présente une difficulté respiratoire d'effort progressive depuis trois semaines. L'examen clinique révèle une tachycardie à 110 battements par minute et des œdèmes déclives bilatéraux. La radiographie thoracique montre une cardiomégalie avec redistribution vasculaire pulmonaire. Les analyses biologiques indiquent une élévation des peptides natriurétiques et une hyponatrémie modérée à 132 mmol/L.";

  // Reveal text progressively
  const charCount = Math.floor(
    interpolate(frame, [40, 350], [0, fullText.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const revealedText = fullText.slice(0, charCount);
  const doneRevealing = charCount >= fullText.length;

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const titleScale = spring({ frame, fps, from: 0.9, to: 1, durationInFrames: 20 });

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        display: "flex",
        flexDirection: "column",
        opacity: fadeIn,
      }}
    >
      {/* Top bar */}
      <div
        style={{
          padding: "25px 50px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <Logo size={0.8} />
        <div
          style={{
            ...fontInter,
            fontSize: 16,
            color: COLORS.textMuted,
          }}
        >
          Dictée Chargé de Communication
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 80px",
        }}
      >
        <div style={{ width: 1300, display: "flex", flexDirection: "column", gap: 30 }}>
          {/* Title */}
          <div
            style={{
              opacity: titleOpacity,
              transform: `scale(${titleScale})`,
              display: "flex",
              alignItems: "center",
              gap: 15,
            }}
          >
            <div
              style={{
                ...fontInter,
                fontWeight: 700,
                fontSize: 36,
                color: COLORS.text,
              }}
            >
              ✅ Correction
            </div>
          </div>

          {/* Text card */}
          <div
            style={{
              background: COLORS.card,
              border: `1px solid ${COLORS.gold}30`,
              borderRadius: 24,
              padding: "50px 55px",
              boxShadow: `0 0 40px ${COLORS.gold}08`,
            }}
          >
            <div
              style={{
                ...fontInter,
                fontSize: 32,
                color: COLORS.text,
                lineHeight: 2,
                letterSpacing: 0.3,
              }}
            >
              {revealedText}
              {!doneRevealing && (
                <span
                  style={{
                    opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0,
                    color: COLORS.gold,
                  }}
                >
                  |
                </span>
              )}
            </div>
          </div>

          {/* Stats bar (appears after text is fully revealed) */}
          {doneRevealing && (
            <div
              style={{
                display: "flex",
                gap: 25,
                opacity: interpolate(frame, [360, 380], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              <div
                style={{
                  ...fontInter,
                  fontSize: 16,
                  color: COLORS.textMuted,
                  background: COLORS.bgLight,
                  padding: "12px 22px",
                  borderRadius: 12,
                  border: `1px solid ${COLORS.border}`,
                }}
              >
                📝 Vérifiez votre texte et comptez vos erreurs
              </div>
              <div
                style={{
                  ...fontInter,
                  fontSize: 16,
                  color: COLORS.gold,
                  background: `${COLORS.gold}10`,
                  padding: "12px 22px",
                  borderRadius: 12,
                  border: `1px solid ${COLORS.gold}20`,
                }}
              >
                🎯 Testez votre niveau sur dictee-pro.fr
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom */}
      <div
        style={{
          padding: "20px 50px",
          textAlign: "center",
          ...fontInter,
          fontSize: 16,
          color: COLORS.textMuted,
          opacity: 0.5,
        }}
      >
        dictee-pro.fr
      </div>
    </AbsoluteFill>
  );
};

// ─── Audio durations in seconds ───
const AUDIO_DURATIONS = [135.18];
const PAUSE_SECONDS = 0;
const INTRO_SECONDS = 4;
const CORRECTION_SECONDS = 15;
const FPS = 30;

// Frame calculations
const introFrames = INTRO_SECONDS * FPS; // 120
const audioFrames = AUDIO_DURATIONS.map((d) => Math.ceil((d + PAUSE_SECONDS) * FPS));
// audio1: 619, audio2: 665, audio3: 614, audio4: 912
const correctionFrames = CORRECTION_SECONDS * FPS; // 450

const totalFrames =
  introFrames +
  audioFrames.reduce((a, b) => a + b, 0) +
  correctionFrames;

const LABELS = [
  "Partie 1",
  "Partie 2",
  "Partie 3",
  "Partie 4",
];

// ─── Main Composition ───
export const YoutubeVideo: React.FC = () => {
  let currentFrame = 0;

  const sequences: { from: number; duration: number; pass: number }[] = [];
  AUDIO_DURATIONS.forEach((_, i) => {
    sequences.push({
      from: introFrames + audioFrames.slice(0, i).reduce((a, b) => a + b, 0),
      duration: audioFrames[i],
      pass: i + 1,
    });
  });

  const correctionStart = introFrames + audioFrames.reduce((a, b) => a + b, 0);

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <GoogleFonts />

      {/* Intro */}
      <Sequence from={0} durationInFrames={introFrames}>
        <IntroTitle />
      </Sequence>

      {/* Audio passes */}
      {sequences.map((seq, i) => (
        <Sequence key={i} from={seq.from} durationInFrames={seq.duration}>
          <DictationScene
            audioFile={"assets/audio_comm_full.mp3"}
            passNumber={seq.pass}
            totalPasses={1}
            audioDurationSec={AUDIO_DURATIONS[i]}
            label={LABELS[i]}
          />
        </Sequence>
      ))}

      {/* Correction */}
      <Sequence from={correctionStart} durationInFrames={correctionFrames}>
        <CorrectionScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export const YOUTUBE_TOTAL_FRAMES = totalFrames;
