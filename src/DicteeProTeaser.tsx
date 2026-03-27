import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  interpolate,
  spring,
  useVideoConfig,
} from "remotion";

// ─── Colors (from DictéePro design system) ───
const COLORS = {
  bg: "#141414",       // 0 0% 8%
  bgLight: "#1F1F1F",  // card bg
  gold: "#C49A3C",     // 40 60% 55%
  goldLight: "#D4B06A",// 40 55% 70%
  goldDark: "#A07A2A", // 40 65% 45%
  text: "#F2F2F2",     // 0 0% 95%
  textMuted: "#A0A0A0",
  red: "#E5484D",      // destructive
  green: "#22C55E",    // success
};

const fontInter: React.CSSProperties = {
  fontFamily: "'Inter', sans-serif",
};

const GoogleFonts: React.FC = () => (
  <style>
    {`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');`}
  </style>
);

// ─── Scene 1: Hook / Problem (frames 0–150, 5s) ───
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Typed text effect for the email
  const emailText = "Bonjour, suite à notre entretien, je me permet de vous transmettre le devis. N'hésitez pas a revenir vers moi si besoin, je serais ravie de convenir d'un créneaux.";
  const charCount = Math.floor(interpolate(frame, [10, 90], [0, emailText.length], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }));
  const typedText = emailText.slice(0, charCount);

  // Subtle, tricky French errors
  const errors = [
    { word: "permet", correct: "permets" },
    { word: "a revenir", correct: "à revenir" },
    { word: "serais", correct: "serai" },
    { word: "créneaux", correct: "créneau" },
  ];

  const errorHighlightOpacity = interpolate(frame, [95, 105], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const statOpacity = interpolate(frame, [110, 125], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const statY = interpolate(frame, [110, 125], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Render text with error highlights
  const renderHighlightedText = () => {
    if (charCount < emailText.length) {
      return (
        <>
          {typedText}
          <span style={{ opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0, color: COLORS.gold }}>|</span>
        </>
      );
    }

    let result: React.ReactNode[] = [];
    let lastIndex = 0;
    errors.forEach((err, i) => {
      const idx = emailText.indexOf(err.word, lastIndex);
      if (idx >= 0) {
        result.push(<span key={`t${i}`}>{emailText.slice(lastIndex, idx)}</span>);
        result.push(
          <span
            key={`e${i}`}
            style={{
              textDecoration: "wavy underline",
              textDecorationColor: COLORS.red,
              textUnderlineOffset: 6,
              opacity: errorHighlightOpacity,
              color: errorHighlightOpacity > 0.5 ? COLORS.red : COLORS.text,
            }}
          >
            {err.word}
          </span>
        );
        lastIndex = idx + err.word.length;
      }
    });
    result.push(<span key="end">{emailText.slice(lastIndex)}</span>);
    return result;
  };

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 50,
      }}
    >
      {/* Fake email UI */}
      <div
        style={{
          background: COLORS.bgLight,
          borderRadius: 20,
          padding: "40px 60px",
          width: 1100,
          border: `1px solid #333`,
        }}
      >
        {/* Email header */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center" }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: COLORS.red }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#F5A623" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: COLORS.green }} />
          <div style={{ ...fontInter, color: COLORS.textMuted, fontSize: 16, marginLeft: 20 }}>
            Nouveau message — à : directeur@entreprise.fr
          </div>
        </div>
        <div style={{ height: 1, background: "#333", marginBottom: 30 }} />

        {/* Email body */}
        <div
          style={{
            ...fontInter,
            fontSize: 30,
            color: COLORS.text,
            lineHeight: 1.8,
            minHeight: 60,
          }}
        >
          {renderHighlightedText()}
        </div>
      </div>

      {/* Stat */}
      <div
        style={{
          ...fontInter,
          fontSize: 24,
          color: COLORS.textMuted,
          opacity: statOpacity,
          transform: `translateY(${statY}px)`,
          textAlign: "center",
        }}
      >
        <span style={{ color: COLORS.gold, fontWeight: 700, fontSize: 36 }}>76%</span>{" "}
        des employeurs remarquent les fautes au quotidien
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2: Solution Reveal (frames 150–330, 6s) ───
const SolutionReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const logoScale = spring({ frame, fps, from: 0.7, to: 1, durationInFrames: 30 });

  const taglineOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });
  const taglineY = interpolate(frame, [30, 50], [25, 0], { extrapolateRight: "clamp" });

  const subtitleOpacity = interpolate(frame, [55, 75], [0, 1], { extrapolateRight: "clamp" });

  // Correction animation
  const correctionProgress = interpolate(frame, [90, 140], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const corrections = [
    { wrong: "permet", right: "permets" },
    { wrong: "a revenir", right: "à revenir" },
    { wrong: "serais", right: "serai" },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${COLORS.bgLight} 0%, ${COLORS.bg} 70%)`,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 40,
      }}
    >
      {/* Logo */}
      <div
        style={{
          opacity: logoOpacity,
          transform: `scale(${logoScale})`,
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div
          style={{
            width: 70,
            height: 70,
            borderRadius: 16,
            background: `linear-gradient(135deg, ${COLORS.bg}, #222)`,
            border: `2px solid ${COLORS.gold}`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            ...fontInter,
            fontWeight: 800,
            fontSize: 40,
            color: COLORS.gold,
          }}
        >
          D
        </div>
        <div style={{ ...fontInter, fontWeight: 700, fontSize: 56, color: COLORS.text }}>
          Dictée<span style={{ color: COLORS.gold }}>Pro</span>
        </div>
      </div>

      {/* Tagline */}
      <div
        style={{
          ...fontInter,
          fontWeight: 700,
          fontSize: 52,
          color: COLORS.text,
          opacity: taglineOpacity,
          transform: `translateY(${taglineY}px)`,
          textAlign: "center",
          lineHeight: 1.4,
        }}
      >
        Améliorez votre{" "}
        <span
          style={{
            background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.goldLight})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          orthographe au travail
        </span>
      </div>

      {/* Subtitle */}
      <div
        style={{
          ...fontInter,
          fontWeight: 300,
          fontSize: 26,
          color: COLORS.textMuted,
          opacity: subtitleOpacity,
          textAlign: "center",
          maxWidth: 900,
          lineHeight: 1.6,
        }}
      >
        Au-delà du correcteur — apprenez à ne plus faire d'erreurs
      </div>

      {/* Correction animation */}
      <div style={{ display: "flex", gap: 40, marginTop: 20 }}>
        {corrections.map((c, i) => {
          const localProgress = interpolate(correctionProgress, [i * 0.3, i * 0.3 + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div
              key={i}
              style={{
                opacity: localProgress,
                background: COLORS.bgLight,
                border: `1px solid ${COLORS.gold}30`,
                borderRadius: 16,
                padding: "20px 30px",
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <span style={{ ...fontInter, fontSize: 22, color: COLORS.red, textDecoration: "line-through" }}>
                {c.wrong}
              </span>
              <span style={{ color: COLORS.gold, fontSize: 20 }}>→</span>
              <span style={{ ...fontInter, fontSize: 22, color: COLORS.green, fontWeight: 600 }}>
                {c.right}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: Features (frames 330–570, 8s) ───
const Features: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const features = [
    {
      icon: "🎯",
      title: "Adapté à votre métier",
      desc: "Dictées personnalisées selon votre secteur et votre fonction",
    },
    {
      icon: "📝",
      title: "Corrections pédagogiques",
      desc: "Comprenez chaque erreur avec des explications claires",
    },
    {
      icon: "📊",
      title: "Progression visible",
      desc: "Suivez votre évolution avec des statistiques détaillées",
    },
    {
      icon: "⚡",
      title: "Vocabulaire réel",
      desc: "Entraînez-vous sur les mots que vous utilisez au quotidien",
    },
  ];

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 50,
      }}
    >
      <div
        style={{
          ...fontInter,
          fontWeight: 700,
          fontSize: 46,
          color: COLORS.text,
          opacity: titleOpacity,
        }}
      >
        Pourquoi <span style={{ color: COLORS.gold }}>DictéePro</span> ?
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, maxWidth: 1200 }}>
        {features.map((f, i) => {
          const row = Math.floor(i / 2);
          const col = i % 2;
          const delay = i * 18;
          const cardOpacity = interpolate(frame, [30 + delay, 50 + delay], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const cardX = interpolate(frame, [30 + delay, 50 + delay], [col === 0 ? -40 : 40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const cardScale = spring({ frame: Math.max(0, frame - 30 - delay), fps, from: 0.9, to: 1, durationInFrames: 20 });

          return (
            <div
              key={i}
              style={{
                opacity: cardOpacity,
                transform: `translateX(${cardX}px) scale(${cardScale})`,
                background: COLORS.bgLight,
                border: `1px solid ${COLORS.gold}20`,
                borderRadius: 20,
                padding: "35px 40px",
                display: "flex",
                alignItems: "flex-start",
                gap: 24,
                width: 540,
              }}
            >
              <div style={{ fontSize: 44, flexShrink: 0 }}>{f.icon}</div>
              <div>
                <div style={{ ...fontInter, fontWeight: 700, fontSize: 24, color: COLORS.text, marginBottom: 8 }}>
                  {f.title}
                </div>
                <div style={{ ...fontInter, fontWeight: 400, fontSize: 18, color: COLORS.textMuted, lineHeight: 1.5 }}>
                  {f.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 4: How it Works (frames 570–720, 5s) ───
const HowItWorks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const steps = [
    { num: "1", text: "Testez votre niveau", icon: "📋" },
    { num: "2", text: "Dictées personnalisées", icon: "🎧" },
    { num: "3", text: "Corrections détaillées", icon: "✅" },
    { num: "4", text: "Progressez chaque jour", icon: "🚀" },
  ];

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  // Progress bar connecting steps
  const progressWidth = interpolate(frame, [40, 120], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${COLORS.bgLight} 0%, ${COLORS.bg} 70%)`,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 60,
      }}
    >
      <div
        style={{
          ...fontInter,
          fontWeight: 700,
          fontSize: 46,
          color: COLORS.text,
          opacity: titleOpacity,
        }}
      >
        Comment ça marche ?
      </div>

      <div style={{ position: "relative" }}>
        {/* Progress line */}
        <div
          style={{
            position: "absolute",
            top: 45,
            left: 80,
            right: 80,
            height: 3,
            background: `${COLORS.gold}20`,
            borderRadius: 2,
          }}
        >
          <div
            style={{
              width: `${progressWidth}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
              borderRadius: 2,
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 60, position: "relative" }}>
          {steps.map((step, i) => {
            const delay = i * 22;
            const opacity = interpolate(frame, [25 + delay, 45 + delay], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const scale = spring({ frame: Math.max(0, frame - 25 - delay), fps, from: 0.6, to: 1, durationInFrames: 20 });

            return (
              <div
                key={i}
                style={{
                  opacity,
                  transform: `scale(${scale})`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 18,
                  width: 230,
                }}
              >
                <div
                  style={{
                    width: 90,
                    height: 90,
                    borderRadius: "50%",
                    background: COLORS.bgLight,
                    border: `3px solid ${COLORS.gold}`,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    fontSize: 40,
                    boxShadow: `0 0 20px ${COLORS.gold}30`,
                  }}
                >
                  {step.icon}
                </div>
                <div
                  style={{
                    ...fontInter,
                    fontWeight: 600,
                    fontSize: 20,
                    color: COLORS.text,
                    textAlign: "center",
                  }}
                >
                  {step.text}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 5: Social Proof (frames 720–810, 3s) ───
const SocialProof: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const numberValue = Math.floor(interpolate(frame, [10, 50], [0, 96], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const numberScale = spring({ frame: Math.max(0, frame - 5), fps, from: 0.5, to: 1, durationInFrames: 30 });
  const textOpacity = interpolate(frame, [40, 60], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 30,
      }}
    >
      <div
        style={{
          ...fontInter,
          fontWeight: 800,
          fontSize: 160,
          transform: `scale(${numberScale})`,
          background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.goldLight})`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          lineHeight: 1,
        }}
      >
        {numberValue}%
      </div>
      <div
        style={{
          ...fontInter,
          fontWeight: 400,
          fontSize: 30,
          color: COLORS.text,
          opacity: textOpacity,
          textAlign: "center",
          maxWidth: 800,
          lineHeight: 1.5,
        }}
      >
        des utilisateurs réduisent leurs fautes
        <br />
        <span style={{ color: COLORS.textMuted }}>après 3 mois d'utilisation régulière</span>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 6: CTA (frames 810–900, 3s) ───
const CallToAction: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mainOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const mainScale = spring({ frame, fps, from: 0.85, to: 1, durationInFrames: 25 });
  const buttonOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const glowPulse = Math.sin(frame * 0.15) * 8 + 15;

  const reassurances = ["Sans carte bancaire", "Immédiat", "Adapté à votre métier"];
  const reassuranceOpacity = interpolate(frame, [40, 55], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${COLORS.bgLight} 0%, ${COLORS.bg} 60%)`,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 35,
      }}
    >
      {/* Logo small */}
      <div
        style={{
          ...fontInter,
          fontWeight: 700,
          fontSize: 28,
          color: COLORS.gold,
          opacity: mainOpacity,
          letterSpacing: 2,
        }}
      >
        DictéePro
      </div>

      {/* CTA Text */}
      <div
        style={{
          ...fontInter,
          fontWeight: 700,
          fontSize: 60,
          color: COLORS.text,
          opacity: mainOpacity,
          transform: `scale(${mainScale})`,
          textAlign: "center",
          lineHeight: 1.3,
        }}
      >
        Prêt à écrire
        <br />
        <span style={{ color: COLORS.gold }}>sans fautes</span> ?
      </div>

      {/* Button */}
      <div
        style={{
          opacity: buttonOpacity,
          background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.goldLight})`,
          color: COLORS.bg,
          ...fontInter,
          fontWeight: 700,
          fontSize: 26,
          padding: "20px 50px",
          borderRadius: 14,
          boxShadow: `0 0 ${glowPulse}px ${COLORS.gold}40`,
        }}
      >
        Tester mon niveau gratuitement
      </div>

      {/* Reassurances */}
      <div
        style={{
          display: "flex",
          gap: 40,
          opacity: reassuranceOpacity,
        }}
      >
        {reassurances.map((r, i) => (
          <div
            key={i}
            style={{
              ...fontInter,
              fontSize: 18,
              color: COLORS.textMuted,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ color: COLORS.green }}>✓</span> {r}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ─── Main Composition ───
export const DicteeProTeaser: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <GoogleFonts />

      {/* Scene 1: Hook — 0s to 5s */}
      <Sequence from={0} durationInFrames={150}>
        <HookScene />
      </Sequence>

      {/* Scene 2: Solution Reveal — 5s to 11s */}
      <Sequence from={150} durationInFrames={180}>
        <SolutionReveal />
      </Sequence>

      {/* Scene 3: Features — 11s to 19s */}
      <Sequence from={330} durationInFrames={240}>
        <Features />
      </Sequence>

      {/* Scene 4: How it works — 19s to 24s */}
      <Sequence from={570} durationInFrames={150}>
        <HowItWorks />
      </Sequence>

      {/* Scene 5: Social Proof — 24s to 27s */}
      <Sequence from={720} durationInFrames={90}>
        <SocialProof />
      </Sequence>

      {/* Scene 6: CTA — 27s to 30s */}
      <Sequence from={810} durationInFrames={90}>
        <CallToAction />
      </Sequence>
    </AbsoluteFill>
  );
};
