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

const AppHeader: React.FC = () => (
  <div
    style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "18px 60px", borderBottom: `1px solid ${COLORS.border}`, background: COLORS.bg,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 38, height: 38, borderRadius: 10, background: COLORS.bg,
          border: `2px solid ${COLORS.gold}`, display: "flex", justifyContent: "center",
          alignItems: "center", ...fontInter, fontWeight: 800, fontSize: 20, color: COLORS.gold,
        }}
      >
        D
      </div>
      <div style={{ ...fontInter, fontWeight: 700, fontSize: 20, color: COLORS.text }}>
        Dictée<span style={{ color: COLORS.gold }}>Pro</span>
      </div>
    </div>
    <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
      <div style={{ ...fontInter, fontSize: 15, color: COLORS.textMuted }}>S'entraîner</div>
      <div style={{ ...fontInter, fontSize: 15, color: COLORS.textMuted }}>Programme</div>
      <div
        style={{
          ...fontInter, fontSize: 14, color: COLORS.bg, background: COLORS.gold,
          padding: "8px 20px", borderRadius: 10, fontWeight: 600,
        }}
      >
        Mon compte
      </div>
    </div>
  </div>
);

// Header height ~74px. Card is 1000px wide centered → left edge at 460px.
// Card padding 50px. Selects start after 45px header area + margins.
// Select 1 center: ~460+50+220 = 730, y: 74 + card-top + select-y ≈ 450
// Select 2 center: ~460+50+500+220 = 1230, y: same
// Button center: 960, y: ~580

const Cursor: React.FC<{ x: number; y: number; clicking?: boolean }> = ({ x, y, clicking }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 28, height: 28, zIndex: 100, transform: clicking ? "scale(0.8)" : "scale(1)", pointerEvents: "none" as const }}>
    <svg viewBox="0 0 24 24" width="28" height="28">
      <path d="M5 3l14 9-7 2-4 7-3-18z" fill="white" stroke="#333" strokeWidth="1" />
    </svg>
  </div>
);

const FakeSelect: React.FC<{ label: string; value: string; showValue: boolean; highlighted?: boolean }> = ({ label, value, showValue, highlighted }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
    <div style={{ ...fontInter, fontSize: 15, fontWeight: 600, color: COLORS.text }}>{label}</div>
    <div
      style={{
        ...fontInter, fontSize: 15, color: showValue ? COLORS.text : COLORS.textMuted,
        background: COLORS.bgLight, border: `1px solid ${highlighted ? COLORS.gold : showValue ? COLORS.gold + "60" : COLORS.border}`,
        borderRadius: 12, padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center",
      }}
    >
      <span>{showValue ? value : `Sélectionnez votre ${label.toLowerCase()}`}</span>
      <span style={{ color: COLORS.textMuted, fontSize: 12 }}>▼</span>
    </div>
  </div>
);

// ─── Scene 1: Choose Secteur & Métier (0–240 frames, 8s) ───
const ChooseProfile: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  const secteurHover = frame > 40 && frame < 70;
  const secteurClick = frame >= 68 && frame <= 74;
  const showSecteur = frame > 72;

  const metierHover = frame > 100 && frame < 130;
  const metierClick = frame >= 128 && frame <= 134;
  const showMetier = frame > 132;

  const buttonActive = showSecteur && showMetier;
  const buttonHover = frame > 165 && buttonActive;
  const buttonClick = frame >= 193 && frame <= 199;
  const buttonClicked = frame > 195;
  const clickScale = buttonClicked ? spring({ frame: frame - 195, fps, from: 0.93, to: 1, durationInFrames: 10 }) : 1;

  // Cursor: moves to secteur select → click → moves to métier select → click → moves to button → click
  // Card: 1000px centered in 1920 = left at 460. Padding 50px each side.
  // Select 1 center x: 460 + 50 + 225 = 735, Select 2 center x: 460 + 50 + 470 + 225 = 1205
  // Selects y: header(74) + flex-center offset (~280) + card header(~130) + select area = ~510
  // Button y: ~610
  const cursorX = interpolate(
    frame,
    [30, 50, 70, 90, 110, 130, 160, 185, 195],
    [500, 730, 730, 730, 1190, 1190, 1190, 960, 960],
    { extrapolateRight: "clamp", extrapolateLeft: "clamp" }
  );
  const cursorY = interpolate(
    frame,
    [30, 50, 70, 90, 110, 130, 160, 185, 195],
    [400, 630, 630, 630, 630, 630, 630, 700, 700],
    { extrapolateRight: "clamp", extrapolateLeft: "clamp" }
  );

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <AppHeader />
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
        <div
          style={{
            opacity: cardOpacity, background: COLORS.card, border: `1px solid ${COLORS.border}`,
            borderRadius: 24, padding: "45px 50px", width: 1000,
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 30 }}>
            <div
              style={{
                width: 58, height: 58, borderRadius: "50%", background: `${COLORS.gold}15`,
                display: "inline-flex", justifyContent: "center", alignItems: "center",
                fontSize: 28, marginBottom: 14,
              }}
            >
              💼
            </div>
            <div style={{ ...fontInter, fontWeight: 700, fontSize: 26, color: COLORS.text }}>
              Commencez votre dictée
            </div>
            <div style={{ ...fontInter, fontSize: 15, color: COLORS.textMuted, marginTop: 6 }}>
              Sélectionnez votre secteur et métier pour une dictée personnalisée
            </div>
          </div>

          <div style={{ display: "flex", gap: 20, marginBottom: 25 }}>
            <FakeSelect label="Secteur d'activité" value="Banque & Finance" showValue={showSecteur} highlighted={secteurHover || secteurClick} />
            <FakeSelect label="Fonction / Métier" value="Chargé(e) de clientèle" showValue={showMetier} highlighted={metierHover || metierClick} />
          </div>

          <div
            style={{
              ...fontInter, fontWeight: 700, fontSize: 17,
              color: buttonActive ? COLORS.bg : COLORS.textMuted,
              background: buttonActive ? `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.goldLight})` : COLORS.border,
              padding: "15px 0", borderRadius: 14, textAlign: "center",
              display: "flex", justifyContent: "center", alignItems: "center", gap: 10,
              transform: `scale(${clickScale})`,
              border: buttonHover ? `2px solid ${COLORS.goldLight}` : "2px solid transparent",
            }}
          >
            <span style={{ fontSize: 18 }}>▶</span>
            Lancer la dictée
          </div>
        </div>
      </div>

      {frame > 30 && <Cursor x={cursorX} y={cursorY} clicking={secteurClick || metierClick || buttonClick} />}
    </AbsoluteFill>
  );
};

// ─── Scene 2: Dictation — 2 sentences, 3 mistakes (0–360 frames, 12s) ───
const DictationScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  const audioPlaying = frame > 20 && frame < 220;
  const audioProgress = interpolate(frame, [20, 220], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 2 phrases, 3 fautes:
  // "on convoqué" → "a convoqué" (homophones)
  // "présenté" → "présenter" (infinitif)
  // "assurance vie" → "assurance-vie" (trait d'union)
  const userText =
    "Le conseiller financier on convoqué ses clients pour leur présenté les nouvelles conditions du contrat d'assurance vie. Les documents seront transmis par courrier recommandé dans les meilleurs délais.";
  const userCharCount = Math.floor(
    interpolate(frame, [30, 250], [0, userText.length], { extrapolateRight: "clamp", extrapolateLeft: "clamp" })
  );
  const typedUserText = userText.slice(0, userCharCount);
  const doneTyping = userCharCount >= userText.length;

  const buttonClicked = frame > 310;
  const clickScale = buttonClicked ? spring({ frame: frame - 310, fps, from: 0.93, to: 1, durationInFrames: 10 }) : 1;

  const bars = [0.6, 0.9, 0.4, 0.8, 0.5, 0.7, 0.3, 0.85, 0.55, 0.75, 0.65, 0.45, 0.8, 0.6, 0.7];

  // Cursor to click corriger
  const showCursor = frame > 280;
  const cursorX = interpolate(frame, [280, 305, 310], [800, 960, 960], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const cursorY = interpolate(frame, [280, 305, 310], [450, 530, 530], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const cursorClicking = frame >= 308 && frame <= 314;

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <AppHeader />
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "flex-start", padding: "35px 60px 0" }}>
        <div style={{ opacity: cardOpacity, width: 1100, display: "flex", flexDirection: "column", gap: 22 }}>
          {/* Audio player */}
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 18, padding: "22px 28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 15 }}>
              <div style={{ ...fontInter, fontWeight: 600, fontSize: 17, color: COLORS.text }}>🎧 Dictée — Banque & Finance</div>
              <div style={{ ...fontInter, fontSize: 13, color: COLORS.gold, background: `${COLORS.gold}15`, padding: "5px 12px", borderRadius: 8, fontWeight: 500 }}>
                Chargé(e) de clientèle
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <div
                style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: audioPlaying ? COLORS.gold : COLORS.border,
                  display: "flex", justifyContent: "center", alignItems: "center",
                  fontSize: 16, color: audioPlaying ? COLORS.bg : COLORS.textMuted, flexShrink: 0,
                }}
              >
                {audioPlaying ? "⏸" : "▶"}
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 3, height: 35 }}>
                {bars.map((h, i) => {
                  const barHeight = audioPlaying ? h * 30 * (0.5 + 0.5 * Math.sin(frame * 0.2 + i * 1.2)) : 4;
                  return (
                    <div key={i} style={{ flex: 1, height: Math.max(4, barHeight), background: audioPlaying ? COLORS.gold : COLORS.border, borderRadius: 2, opacity: audioPlaying ? 0.8 : 0.3 }} />
                  );
                })}
              </div>
            </div>
            <div style={{ height: 4, background: COLORS.border, borderRadius: 2, overflow: "hidden" }}>
              <div style={{ width: `${audioProgress}%`, height: "100%", background: COLORS.gold, borderRadius: 2 }} />
            </div>
          </div>

          {/* User input — NO dictation text */}
          <div style={{ background: COLORS.card, border: `1px solid ${doneTyping ? COLORS.gold : COLORS.border}`, borderRadius: 18, padding: "22px 28px" }}>
            <div style={{ ...fontInter, fontWeight: 600, fontSize: 15, color: COLORS.text, marginBottom: 10 }}>Votre dictée</div>
            <div style={{ ...fontInter, fontSize: 19, color: userCharCount > 0 ? COLORS.text : COLORS.textMuted, lineHeight: 1.8, minHeight: 100 }}>
              {userCharCount > 0 ? typedUserText : "Recopiez la dictée ici..."}
              {!doneTyping && userCharCount > 0 && (
                <span style={{ opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0, color: COLORS.gold }}>|</span>
              )}
            </div>
          </div>

          {/* Correct button */}
          <div
            style={{
              ...fontInter, fontWeight: 700, fontSize: 17,
              color: doneTyping ? COLORS.bg : COLORS.textMuted,
              background: doneTyping ? `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.goldLight})` : COLORS.border,
              padding: "15px 0", borderRadius: 14, textAlign: "center",
              display: "flex", justifyContent: "center", alignItems: "center", gap: 10,
              transform: `scale(${clickScale})`,
            }}
          >
            <span style={{ fontSize: 16 }}>✓</span>
            {buttonClicked ? "Correction en cours..." : "Corriger"}
          </div>
        </div>
      </div>

      {showCursor && <Cursor x={cursorX} y={cursorY} clicking={cursorClicking} />}
    </AbsoluteFill>
  );
};

// ─── Mistake Card Component ───
const MistakeCard: React.FC<{
  opacity: number; y: number;
  category: string; catColor: string; subCategory: string; pts: string;
  wrong: string; right: string; explanation: string; rule: string;
}> = ({ opacity, y, category, catColor, subCategory, pts, wrong, right, explanation, rule }) => (
  <div
    style={{
      opacity, transform: `translateY(${y}px)`,
      background: COLORS.card, border: `1px solid ${COLORS.border}`,
      borderRadius: 16, padding: "22px 26px",
    }}
  >
    <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
      <div style={{ ...fontInter, fontSize: 12, fontWeight: 600, background: `${catColor}15`, color: catColor, border: `1px solid ${catColor}30`, padding: "3px 10px", borderRadius: 7 }}>{category}</div>
      <div style={{ ...fontInter, fontSize: 12, color: COLORS.textMuted, border: `1px solid ${COLORS.border}`, padding: "3px 10px", borderRadius: 7 }}>{subCategory}</div>
      <div style={{ ...fontInter, fontSize: 12, fontWeight: 600, color: COLORS.red, padding: "3px 8px", borderRadius: 7, fontFamily: "monospace" }}>{pts}</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
      <span style={{ ...fontInter, fontSize: 17, fontWeight: 600, background: `${COLORS.red}15`, color: COLORS.red, padding: "3px 10px", borderRadius: 7, textDecoration: "line-through" }}>{wrong}</span>
      <span style={{ color: COLORS.textMuted }}>→</span>
      <span style={{ ...fontInter, fontSize: 17, fontWeight: 600, background: `${COLORS.green}15`, color: COLORS.green, padding: "3px 10px", borderRadius: 7 }}>{right}</span>
    </div>
    <div style={{ ...fontInter, fontSize: 14, color: COLORS.text, lineHeight: 1.6, marginBottom: 10 }}>{explanation}</div>
    <div style={{ background: COLORS.bgLight, borderRadius: 10, padding: "12px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
        <span style={{ fontSize: 12 }}>📖</span>
        <span style={{ ...fontInter, fontSize: 12, fontWeight: 600, color: COLORS.textMuted }}>Règle</span>
      </div>
      <div style={{ ...fontInter, fontSize: 13, color: COLORS.text, lineHeight: 1.5 }}>{rule}</div>
    </div>
  </div>
);

// ─── Scene 3: Correction (0–510 frames, 17s) ───
const CorrectionScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: "clamp" });

  // Score: 3 fautes → -4 (grammaire) -3 (conjugaison) -5 (orthographe) = -12 → 88/100
  const scoreValue = Math.floor(interpolate(frame, [10, 50], [0, 88], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const scoreScale = spring({ frame: Math.max(0, frame - 5), fps, from: 0.6, to: 1, durationInFrames: 30 });

  const m1Op = interpolate(frame, [70, 90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m1Y = interpolate(frame, [70, 90], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m2Op = interpolate(frame, [130, 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m2Y = interpolate(frame, [130, 150], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m3Op = interpolate(frame, [190, 210], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m3Y = interpolate(frame, [190, 210], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const scrollY = interpolate(frame, [160, 220, 300, 360], [0, -130, -130, -350], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const errStyle = {
    background: `${COLORS.red}25`, color: COLORS.red, padding: "2px 5px", borderRadius: 4,
    textDecoration: "wavy underline" as const, textDecorationColor: COLORS.red, textUnderlineOffset: 4,
  };

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <AppHeader />
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "flex-start", padding: "30px 60px 0", opacity: fadeIn, overflow: "hidden" }}>
        <div style={{ width: 1100, display: "flex", flexDirection: "column", gap: 18, transform: `translateY(${scrollY}px)` }}>
          {/* Score */}
          <div style={{ background: `linear-gradient(135deg, ${COLORS.card}, ${COLORS.bgLight})`, border: `1px solid ${COLORS.border}`, borderRadius: 18, padding: "25px", textAlign: "center" }}>
            <div style={{ fontSize: 42, marginBottom: 6 }}>🎉</div>
            <div style={{ ...fontInter, fontWeight: 800, fontSize: 60, color: COLORS.green, transform: `scale(${scoreScale})`, display: "inline-block" }}>
              {scoreValue}/100
            </div>
            <div style={{ ...fontInter, fontSize: 18, color: COLORS.textMuted, marginTop: 4 }}>3 faute(s)</div>
          </div>

          {/* User text */}
          <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: "22px 26px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 16 }}>✏️</span>
              <span style={{ ...fontInter, fontWeight: 600, fontSize: 16, color: COLORS.text }}>Votre texte</span>
            </div>
            <div style={{ ...fontInter, fontSize: 17, color: COLORS.text, lineHeight: 1.8 }}>
              Le conseiller financier <span style={errStyle}>on convoqué</span> ses clients pour leur <span style={errStyle}>présenté</span> les nouvelles conditions du contrat d'<span style={errStyle}>assurance vie</span>. Les documents seront transmis par courrier recommandé dans les meilleurs délais.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
            <span style={{ fontSize: 16 }}>⚠️</span>
            <span style={{ ...fontInter, fontWeight: 600, fontSize: 16, color: COLORS.text }}>Détail des erreurs</span>
          </div>

          <MistakeCard opacity={m1Op} y={m1Y} category="Grammaire" catColor={COLORS.warning} subCategory="Homophones grammaticaux" pts="-4 pts" wrong="on convoqué" right="a convoqué" explanation="« On » est un pronom indéfini. Ici, c'est l'auxiliaire « avoir » conjugué à la 3e personne qui est attendu." rule="Remplacez par « avait ». Si la phrase fonctionne, c'est « a »." />
          <MistakeCard opacity={m2Op} y={m2Y} category="Conjugaison" catColor={COLORS.blue} subCategory="Infinitif/Participe passé" pts="-3 pts" wrong="présenté" right="présenter" explanation="Après « pour leur », on attend un infinitif. Remplacez par « vendre » : si ça marche, c'est l'infinitif." rule="Après une préposition (pour, sans, avant de...), le verbe se met toujours à l'infinitif." />
          <MistakeCard opacity={m3Op} y={m3Y} category="Orthographe" catColor={COLORS.red} subCategory="Trait d'union" pts="-5 pts" wrong="assurance vie" right="assurance-vie" explanation="« Assurance-vie » est un nom composé qui prend obligatoirement un trait d'union." rule="Les noms composés avec « assurance » prennent un trait d'union : assurance-vie, assurance-maladie." />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 4: Profil de compétences (0–300 frames, 10s) ───
const SkillProfile: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: "clamp" });
  const titleScale = spring({ frame, fps, from: 0.9, to: 1, durationInFrames: 20 });

  const skills = [
    { label: "Grammaire", before: 62, after: 58, color: COLORS.warning, lost: true },
    { label: "Conjugaison", before: 55, after: 52, color: COLORS.blue, lost: true },
    { label: "Orthographe", before: 70, after: 65, color: COLORS.red, lost: true },
    { label: "Accords", before: 78, after: 78, color: COLORS.green, lost: false },
    { label: "Ponctuation", before: 85, after: 85, color: "#8B5CF6", lost: false },
  ];

  return (
    <AbsoluteFill style={{ background: COLORS.bg, display: "flex", flexDirection: "column", opacity: fadeIn }}>
      <AppHeader />
      <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
        <div style={{ width: 1100, display: "flex", gap: 40 }}>
          {/* Left: description */}
          <div style={{ width: 350, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
            <div style={{ fontSize: 50 }}>📊</div>
            <div style={{ ...fontInter, fontWeight: 700, fontSize: 28, color: COLORS.text, textAlign: "center" }}>
              Votre profil
            </div>
            <div style={{ ...fontInter, fontSize: 15, color: COLORS.textMuted, textAlign: "center", lineHeight: 1.5 }}>
              Vos compétences évoluent après chaque dictée
            </div>
          </div>

          {/* Right: skill bars */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ ...fontInter, fontWeight: 700, fontSize: 22, color: COLORS.text, transform: `scale(${titleScale})` }}>
              Compétences par catégorie
            </div>

            {skills.map((skill, i) => {
              const delay = i * 15;
              const barOpacity = interpolate(frame, [30 + delay, 50 + delay], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

              // Animate bar from "before" to "after"
              const barWidth = interpolate(
                frame,
                [50 + delay, 80 + delay, 130 + delay, 160 + delay],
                [0, skill.before, skill.before, skill.after],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );

              // Show change indicator
              const changeOpacity = interpolate(frame, [160 + delay, 180 + delay], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

              return (
                <div key={i} style={{ opacity: barOpacity }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <div style={{ ...fontInter, fontSize: 16, fontWeight: 600, color: COLORS.text }}>{skill.label}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ ...fontInter, fontSize: 16, fontWeight: 700, color: skill.color }}>{Math.round(barWidth)}%</span>
                      {skill.lost && (
                        <span style={{ ...fontInter, fontSize: 13, color: COLORS.red, opacity: changeOpacity, fontWeight: 600 }}>
                          ▼ -{skill.before - skill.after}
                        </span>
                      )}
                      {!skill.lost && (
                        <span style={{ ...fontInter, fontSize: 13, color: COLORS.green, opacity: changeOpacity, fontWeight: 600 }}>
                          ✓
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ height: 14, background: COLORS.border, borderRadius: 7, overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${barWidth}%`, height: "100%",
                        background: `linear-gradient(90deg, ${skill.color}, ${skill.color}CC)`,
                        borderRadius: 7,
                      }}
                    />
                  </div>
                </div>
              );
            })}

            {/* CTA */}
            <div
              style={{
                marginTop: 15, opacity: interpolate(frame, [220, 240], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                ...fontInter, fontSize: 15, color: COLORS.gold, background: `${COLORS.gold}10`,
                padding: "14px 20px", borderRadius: 12, border: `1px solid ${COLORS.gold}20`,
                textAlign: "center", fontWeight: 600,
              }}
            >
              🎯 Entraînez-vous sur vos points faibles sur dictee-pro.fr
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Main Composition (8 + 12 + 17 + 10 = 47s = 1410 frames) ───
export const DemoVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <GoogleFonts />

      {/* Scene 1: Choose profile — 0s to 8s */}
      <Sequence from={0} durationInFrames={240}>
        <ChooseProfile />
      </Sequence>

      {/* Scene 2: Dictation — 8s to 20s */}
      <Sequence from={240} durationInFrames={360}>
        <DictationScreen />
      </Sequence>

      {/* Scene 3: Correction — 20s to 37s */}
      <Sequence from={600} durationInFrames={510}>
        <CorrectionScreen />
      </Sequence>

      {/* Scene 4: Skill profile — 37s to 47s */}
      <Sequence from={1110} durationInFrames={300}>
        <SkillProfile />
      </Sequence>
    </AbsoluteFill>
  );
};
