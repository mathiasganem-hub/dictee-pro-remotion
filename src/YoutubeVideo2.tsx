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

// ─── Intro ───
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
      <div style={{ opacity: logoOpacity, transform: `scale(${logoScale})` }}>
        <Logo size={1.2} />
      </div>
      <div style={{ opacity: titleOpacity, transform: `translateY(${titleY}px)`, textAlign: "center" }}>
        <div style={{ ...fontInter, fontWeight: 800, fontSize: 64, color: COLORS.text, lineHeight: 1.3 }}>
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
          Agent d'Accueil
        </div>
      </div>
      <div style={{ opacity: badgeOpacity, display: "flex", gap: 20 }}>
        <div
          style={{
            ...fontInter, fontSize: 18, fontWeight: 600, color: COLORS.gold,
            background: `${COLORS.gold}15`, border: `1px solid ${COLORS.gold}30`,
            padding: "10px 24px", borderRadius: 12,
          }}
        >
          📋 Accueil & Services
        </div>
        <div
          style={{
            ...fontInter, fontSize: 18, fontWeight: 600, color: COLORS.gold,
            background: `${COLORS.gold}15`, border: `1px solid ${COLORS.gold}30`,
            padding: "10px 24px", borderRadius: 12,
          }}
        >
          📝 78 mots
        </div>
      </div>
      <div style={{ ...fontInter, fontSize: 22, color: COLORS.textMuted, opacity: subtitleOpacity, textAlign: "center" }}>
        Écoutez attentivement et recopiez la dictée
      </div>
    </AbsoluteFill>
  );
};

// ─── Dictation Scene (one full phrase = 3 plays in one sequence) ───
const DictationPhrase: React.FC<{
  audioFile: string;
  phraseNumber: number;
  totalPhrases: number;
  audioDurationSec: number;
  totalDurationFrames: number;
}> = ({ audioFile, phraseNumber, totalPhrases, audioDurationSec, totalDurationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  const singlePlayFrames = Math.ceil(audioDurationSec * fps);
  const totalDurationSec = totalDurationFrames / fps;

  // Which play are we on? (0, 1, 2)
  const localFrameInCycle = frame % singlePlayFrames;
  const isPlaying = localFrameInCycle < singlePlayFrames && frame < singlePlayFrames * PLAYS_PER_PHRASE;

  // Overall progress
  const audioProgress = interpolate(frame, [0, singlePlayFrames * PLAYS_PER_PHRASE], [0, 100], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const currentTimeSec = Math.min(frame / fps, totalDurationSec);
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const bars = Array.from({ length: 40 }, (_, i) => 0.3 + 0.7 * Math.abs(Math.sin(i * 0.7)));
  const pausePulse = Math.sin(frame * 0.1) * 0.3 + 0.7;

  // Determine if audio is currently sounding (not in gap between plays)
  const audioActive = frame < singlePlayFrames * PLAYS_PER_PHRASE;

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        opacity: fadeIn,
      }}
    >
      {/* Play audio 3 times using Sequence offsets */}
      {Array.from({ length: PLAYS_PER_PHRASE }, (_, i) => (
        <Sequence key={i} from={i * singlePlayFrames} durationInFrames={singlePlayFrames}>
          <Audio src={staticFile(audioFile)} />
        </Sequence>
      ))}

      {/* Top bar */}
      <div
        style={{
          position: "absolute", top: 0, left: 0, right: 0,
          padding: "25px 50px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <Logo size={0.8} />
        <div style={{ ...fontInter, fontSize: 16, color: COLORS.textMuted }}>
          Dictée Comptable
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 35, width: 1200 }}>
        {/* Phrase progress dots */}
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {Array.from({ length: totalPhrases }, (_, i) => (
            <div
              key={i}
              style={{
                width: i === phraseNumber - 1 ? 50 : 12,
                height: 12,
                borderRadius: 6,
                background: i < phraseNumber ? COLORS.gold : COLORS.border,
                opacity: i === phraseNumber - 1 ? 1 : 0.5,
              }}
            />
          ))}
        </div>

        {/* Phrase label */}
        <div style={{ textAlign: "center" }}>
          <div style={{ ...fontInter, fontWeight: 700, fontSize: 36, color: COLORS.text }}>
            Partie {phraseNumber}
          </div>
        </div>

        {/* Audio player */}
        <div
          style={{
            background: COLORS.card,
            border: `1px solid ${audioActive ? COLORS.gold + "50" : COLORS.border}`,
            borderRadius: 24, padding: "40px 50px", width: "100%",
            boxShadow: audioActive ? `0 0 40px ${COLORS.gold}15` : "none",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 25, marginBottom: 25 }}>
            <div
              style={{
                width: 64, height: 64, borderRadius: "50%",
                background: audioActive ? COLORS.gold : COLORS.border,
                display: "flex", justifyContent: "center", alignItems: "center",
                fontSize: 24, color: audioActive ? COLORS.bg : COLORS.textMuted, flexShrink: 0,
              }}
            >
              {audioActive ? "⏸" : "▶"}
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 3, height: 50 }}>
              {bars.map((h, i) => {
                const barProgress = (i / bars.length) * 100;
                const isPast = barProgress < audioProgress;
                const barHeight = audioActive
                  ? h * 45 * (0.4 + 0.6 * Math.abs(Math.sin(frame * 0.15 + i * 0.8)))
                  : h * 20;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1, height: Math.max(4, barHeight),
                      background: isPast ? COLORS.gold : COLORS.border,
                      borderRadius: 2, opacity: isPast ? 0.9 : 0.3,
                    }}
                  />
                );
              })}
            </div>
          </div>
          <div style={{ height: 6, background: COLORS.border, borderRadius: 3, overflow: "hidden", marginBottom: 15 }}>
            <div
              style={{
                width: `${audioProgress}%`, height: "100%",
                background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`, borderRadius: 3,
              }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", ...fontInter, fontSize: 16, color: COLORS.textMuted }}>
            <span>{formatTime(currentTimeSec)}</span>
            <span>{formatTime(totalDurationSec)}</span>
          </div>
        </div>

        {/* Status */}
        <div
          style={{
            ...fontInter, fontSize: 22, fontWeight: 500,
            color: audioActive ? COLORS.gold : COLORS.textMuted,
            display: "flex", alignItems: "center", gap: 12,
            opacity: !audioActive ? pausePulse : 1,
          }}
        >
          {audioActive ? (
            <><span style={{ fontSize: 14 }}>✏️</span> Écrivez ce que vous entendez</>
          ) : (
            <><span style={{ fontSize: 14 }}>✏️</span> Écrivez ce que vous avez entendu</>
          )}
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 30, ...fontInter, fontSize: 16, color: COLORS.textMuted, opacity: 0.5 }}>
        dictee-pro.fr
      </div>
    </AbsoluteFill>
  );
};

// ─── Correction ───
const CorrectionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: "clamp" });
  const titleScale = spring({ frame, fps, from: 0.9, to: 1, durationInFrames: 20 });

  const fullText =
    "Les factures fournisseurs enregistrées au cours du mois de janvier devront être rapprochées des bons de commande correspondants avant la clôture de l'exercice comptable. Le solde du compte client présente un écart de deux mille trois cents euros par rapport au relevé bancaire, et une écriture de régularisation a été passée ce matin. Nous vous prions de bien vouloir transmettre les justificatifs de paiement relatifs aux charges locatives du dernier trimestre, afin que nous puissions procéder à leur comptabilisation.";

  const charCount = Math.floor(
    interpolate(frame, [40, 380], [0, fullText.length], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    })
  );
  const revealedText = fullText.slice(0, charCount);
  const doneRevealing = charCount >= fullText.length;

  return (
    <AbsoluteFill style={{ background: COLORS.bg, display: "flex", flexDirection: "column", opacity: fadeIn }}>
      <div
        style={{
          padding: "25px 50px", display: "flex", justifyContent: "space-between",
          alignItems: "center", borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <Logo size={0.8} />
        <div style={{ ...fontInter, fontSize: 16, color: COLORS.textMuted }}>
          Dictée Comptable
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 80px" }}>
        <div style={{ width: 1300, display: "flex", flexDirection: "column", gap: 30 }}>
          <div style={{ transform: `scale(${titleScale})`, display: "flex", alignItems: "center", gap: 15 }}>
            <div style={{ ...fontInter, fontWeight: 700, fontSize: 36, color: COLORS.text }}>
              ✅ Correction
            </div>
          </div>
          <div
            style={{
              background: COLORS.card, border: `1px solid ${COLORS.gold}30`,
              borderRadius: 24, padding: "50px 55px", boxShadow: `0 0 40px ${COLORS.gold}08`,
            }}
          >
            <div style={{ ...fontInter, fontSize: 32, color: COLORS.text, lineHeight: 2, letterSpacing: 0.3 }}>
              {revealedText}
              {!doneRevealing && (
                <span style={{ opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0, color: COLORS.gold }}>|</span>
              )}
            </div>
          </div>
          {doneRevealing && (
            <div
              style={{
                display: "flex", gap: 25,
                opacity: interpolate(frame, [390, 410], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              }}
            >
              <div
                style={{
                  ...fontInter, fontSize: 16, color: COLORS.textMuted, background: COLORS.bgLight,
                  padding: "12px 22px", borderRadius: 12, border: `1px solid ${COLORS.border}`,
                }}
              >
                📝 Vérifiez votre texte et comptez vos erreurs
              </div>
              <div
                style={{
                  ...fontInter, fontSize: 16, color: COLORS.gold, background: `${COLORS.gold}10`,
                  padding: "12px 22px", borderRadius: 12, border: `1px solid ${COLORS.gold}20`,
                }}
              >
                🎯 Testez votre niveau sur dictee-pro.fr
              </div>
            </div>
          )}
        </div>
      </div>
      <div style={{ padding: "20px 50px", textAlign: "center", ...fontInter, fontSize: 16, color: COLORS.textMuted, opacity: 0.5 }}>
        dictee-pro.fr
      </div>
    </AbsoluteFill>
  );
};

// ─── Config ───
const AUDIO_DURATIONS = [11.1, 10.79, 13.9];
const PLAYS_PER_PHRASE = 3;
const PAUSE_BETWEEN_PLAYS = 0; // no pause between repeats (same audio feel)
const PAUSE_BETWEEN_PHRASES = 5; // pause between different phrases - 5 secondes comme demandé
const FPS = 30;
const INTRO_FRAMES = 4 * FPS;
const CORRECTION_FRAMES = 15 * FPS;

// Build sequence plan: for each phrase, play audio 3 times with pauses
type PhraseSequence = {
  from: number;
  duration: number;
  audioFile: string;
  phraseNumber: number;
  audioDuration: number;
};

const buildSequences = (): { items: PhraseSequence[]; correctionStart: number; totalFrames: number } => {
  const items: PhraseSequence[] = [];
  let currentFrame = INTRO_FRAMES;

  for (let phrase = 0; phrase < AUDIO_DURATIONS.length; phrase++) {
    const audioDur = AUDIO_DURATIONS[phrase];
    // Total frames for 3 plays back to back + pause after
    const phraseTotalFrames = Math.ceil(audioDur * FPS) * PLAYS_PER_PHRASE + PAUSE_BETWEEN_PHRASES * FPS;

    items.push({
      from: currentFrame,
      duration: phraseTotalFrames,
      audioFile: `assets/audio15-${phrase + 1}.mp3`,
      phraseNumber: phrase + 1,
      audioDuration: audioDur,
    });

    currentFrame += phraseTotalFrames;
  }

  const correctionStart = currentFrame;
  const totalFrames = correctionStart + CORRECTION_FRAMES;

  return { items, correctionStart, totalFrames };
};

const { items: SEQUENCES, correctionStart: CORRECTION_START, totalFrames: TOTAL } = buildSequences();

export const YOUTUBE2_TOTAL_FRAMES = TOTAL;

export const YoutubeVideo2: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <GoogleFonts />

      <Sequence from={0} durationInFrames={INTRO_FRAMES}>
        <IntroTitle />
      </Sequence>

      {SEQUENCES.map((seq, i) => (
        <Sequence key={i} from={seq.from} durationInFrames={seq.duration}>
          <DictationPhrase
            audioFile={seq.audioFile}
            phraseNumber={seq.phraseNumber}
            totalPhrases={AUDIO_DURATIONS.length}
            audioDurationSec={seq.audioDuration}
            totalDurationFrames={seq.duration}
          />
        </Sequence>
      ))}

      <Sequence from={CORRECTION_START} durationInFrames={CORRECTION_FRAMES}>
        <CorrectionScene />
      </Sequence>
    </AbsoluteFill>
  );
};
