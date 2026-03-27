import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  interpolate,
  spring,
  useVideoConfig,
} from "remotion";

const COLORS = {
  bg: "#141414",
  bgLight: "#1F1F1F",
  gold: "#C49A3C",
  goldLight: "#D4B06A",
  text: "#F2F2F2",
  textMuted: "#A0A0A0",
  red: "#E5484D",
  green: "#22C55E",
};

const fontInter: React.CSSProperties = {
  fontFamily: "'Inter', sans-serif",
};

const GoogleFonts: React.FC = () => (
  <style>
    {`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');`}
  </style>
);

// ─── Scene 1: Email typing (0–525 frames, 17.5s) ───
// Typing at 40% speed (~7.5s) + 10s pause after
const EmailTyping: React.FC = () => {
  const frame = useCurrentFrame();

  const lines = [
    { text: "Bonjour,", break: true },
    { text: "Je me permet de vous contacter", break: false },
    { text: "suite à votre annonce publiée", break: false },
    { text: "sur LinkedIn.", break: true },
    { text: "Votre entreprise correspond", break: false },
    { text: "exactement au type de structure", break: false },
    { text: "dans laquelle j'aimerais évoluer.", break: false },
    { text: "Les missions que vous avez", break: false },
    { text: "décrites m'ont particulièrement", break: false },
    { text: "interpellé.", break: true },
    { text: "Dans l'attente de votre retour,", break: false },
    { text: "je reste disponible pour tout", break: false },
    { text: "renseignements complémentaires.", break: true },
    { text: "Cordialement,", break: false },
  ];

  const fullText = lines.map((l) => l.text).join("\n");
  // Typing over ~10s (300 frames)
  const charCount = Math.floor(
    interpolate(frame, [10, 300], [0, fullText.length], {
      extrapolateRight: "clamp",
      extrapolateLeft: "clamp",
    })
  );
  const typedText = fullText.slice(0, charCount);
  const showCursor = charCount < fullText.length;

  // Split typed text back into lines for rendering
  const typedLines = typedText.split("\n");

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
      }}
    >
      <div
        style={{
          background: COLORS.bgLight,
          borderRadius: 30,
          padding: "50px 55px",
          width: 980,
          border: `1px solid #333`,
        }}
      >
        {/* Email header bar */}
        <div style={{ display: "flex", gap: 14, marginBottom: 25, alignItems: "center" }}>
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: COLORS.red }} />
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#F5A623" }} />
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: COLORS.green }} />
          <div
            style={{
              ...fontInter,
              color: COLORS.textMuted,
              fontSize: 22,
              marginLeft: 20,
            }}
          >
            Nouveau message
          </div>
        </div>
        <div style={{ height: 1, background: "#333", marginBottom: 35 }} />

        {/* Email body */}
        <div style={{ minHeight: 700 }}>
          {typedLines.map((line, i) => {
            const needsBreakAfter = i < lines.length && lines[i]?.break;
            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    ...fontInter,
                    fontSize: 34,
                    color: COLORS.text,
                    lineHeight: 1.7,
                  }}
                >
                  {line}
                  {i === typedLines.length - 1 && showCursor && (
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
                {needsBreakAfter && line.length > 0 && <div style={{ height: 25 }} />}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2: "Combien de fautes ?" + pause (90–240 frames, 5s) ───
const QuestionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const questionOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });
  const questionScale = spring({
    frame,
    fps,
    from: 0.85,
    to: 1,
    durationInFrames: 25,
  });

  // The email stays visible behind, slightly dimmed
  const lines = [
    "Bonjour,",
    "",
    "Suite à notre échange de ce matin, vous trouverez ci-joint",
    "les documents que je vous ai envoyé concernant le projet.",
    "",
    "Je reste à votre disposition pour toutes informations",
    "complémentaires.",
    "",
    "Bien cordialement",
    "Marc",
  ];

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
      }}
    >
      {/* Email still visible but dimmed */}
      <div
        style={{
          position: "absolute",
          background: COLORS.bgLight,
          borderRadius: 30,
          padding: "50px 55px",
          width: 980,
          border: `1px solid #333`,
          opacity: 0.3,
        }}
      >
        <div style={{ display: "flex", gap: 14, marginBottom: 25, alignItems: "center" }}>
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: COLORS.red }} />
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#F5A623" }} />
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: COLORS.green }} />
        </div>
        <div style={{ height: 1, background: "#333", marginBottom: 35 }} />
        <div
          style={{
            ...fontInter,
            fontSize: 40,
            color: COLORS.text,
            lineHeight: 1.9,
            whiteSpace: "pre-wrap",
          }}
        >
          {lines.join("\n")}
        </div>
      </div>

      {/* Question overlay */}
      <div
        style={{
          opacity: questionOpacity,
          transform: `scale(${questionScale})`,
          textAlign: "center",
          zIndex: 10,
          background: `${COLORS.bg}E0`,
          padding: "60px 80px",
          borderRadius: 30,
          border: `2px solid ${COLORS.gold}40`,
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          style={{
            ...fontInter,
            fontWeight: 700,
            fontSize: 58,
            color: COLORS.text,
            lineHeight: 1.4,
          }}
        >
          Combien de fautes
          <br />
          voyez-vous dans ce{" "}
          <span style={{ color: COLORS.gold }}>mail</span> ?
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: CTA "Testez votre niveau" (240–330 frames, 3s) ───
const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mainOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });
  const mainScale = spring({ frame, fps, from: 0.8, to: 1, durationInFrames: 25 });
  const buttonOpacity = interpolate(frame, [20, 35], [0, 1], {
    extrapolateRight: "clamp",
  });
  const buttonScale = spring({
    frame: Math.max(0, frame - 20),
    fps,
    from: 0.85,
    to: 1,
    durationInFrames: 20,
  });
  const glowPulse = Math.sin(frame * 0.15) * 10 + 18;

  // Logo
  const logoOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, ${COLORS.bgLight} 0%, ${COLORS.bg} 60%)`,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "column",
        gap: 45,
      }}
    >
      {/* Logo */}
      <div
        style={{
          opacity: logoOpacity,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: `linear-gradient(135deg, ${COLORS.bg}, #222)`,
            border: `2px solid ${COLORS.gold}`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            ...fontInter,
            fontWeight: 800,
            fontSize: 32,
            color: COLORS.gold,
          }}
        >
          D
        </div>
        <div
          style={{
            ...fontInter,
            fontWeight: 700,
            fontSize: 36,
            color: COLORS.text,
          }}
        >
          Dictée<span style={{ color: COLORS.gold }}>Pro</span>
        </div>
      </div>

      {/* Main text */}
      <div
        style={{
          ...fontInter,
          fontWeight: 700,
          fontSize: 64,
          color: COLORS.text,
          opacity: mainOpacity,
          transform: `scale(${mainScale})`,
          textAlign: "center",
          lineHeight: 1.3,
        }}
      >
        Testez votre niveau
        <br />
        <span style={{ color: COLORS.gold }}>dans votre métier</span>
      </div>

      {/* Button */}
      <div
        style={{
          opacity: buttonOpacity,
          transform: `scale(${buttonScale})`,
          background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.goldLight})`,
          color: COLORS.bg,
          ...fontInter,
          fontWeight: 700,
          fontSize: 28,
          padding: "22px 60px",
          borderRadius: 16,
          boxShadow: `0 0 ${glowPulse}px ${COLORS.gold}50`,
        }}
      >
        C'est gratuit →
      </div>
    </AbsoluteFill>
  );
};

// ─── Email-only scene (10s typing + 10s pause = 20s = 600 frames) ───
export const EmailScene: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <GoogleFonts />
      <Sequence from={0} durationInFrames={600}>
        <EmailTyping />
      </Sequence>
    </AbsoluteFill>
  );
};

// ─── Main Composition ───
export const DicteeProAd: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <GoogleFonts />

      {/* Scene 1: Email typing — 0s to 3s */}
      <Sequence from={0} durationInFrames={90}>
        <EmailTyping />
      </Sequence>

      {/* Scene 2: "Combien de fautes ?" + 2s pause — 3s to 8s */}
      <Sequence from={90} durationInFrames={150}>
        <QuestionScene />
      </Sequence>

      {/* Scene 3: CTA — 8s to 11s */}
      <Sequence from={240} durationInFrames={90}>
        <CTAScene />
      </Sequence>
    </AbsoluteFill>
  );
};
