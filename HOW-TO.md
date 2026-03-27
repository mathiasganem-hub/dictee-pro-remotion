# Comment créer une vidéo dictée YouTube

Il y a 2 formats de vidéo :

- **YoutubeVideo** (`src/YoutubeVideo.tsx`) — 1 audio = 1 partie (ex: chaque audio contient déjà les 3 lectures)
- **YoutubeVideo2** (`src/YoutubeVideo2.tsx`) — 1 audio = 1 phrase, répétée 3 fois automatiquement par partie

---

## Format 1 : Un audio par partie (YoutubeVideo)

### 1. Préparer les audios

```bash
cp mes-audios/*.mp3 public/assets/audio-{1,2,3,4}.mp3
```

### 2. Modifier `src/YoutubeVideo.tsx`

**Titre & badges** — chercher `IntroTitle` :
- Titre : `Secrétaire Médicale` → votre métier
- Badge secteur : `🏥 Santé & Médical` → votre secteur
- Nombre de mots : `📝 54 mots` → votre nombre

**Durées des audios** — chercher `AUDIO_DURATIONS` :
```ts
const AUDIO_DURATIONS = [17.63, 19.15, 17.48, 27.40];
```

**Labels des parties** — chercher `LABELS` :
```ts
const LABELS = ["Partie 1", "Partie 2", "Partie 3", "Partie 4"];
```

**Texte de correction** — chercher `fullText` dans `CorrectionScene`.

### 3. Exporter

```bash
npx remotion render YoutubeVideo ~/Video/ma-dictee.mp4
```

---

## Format 2 : Un audio par phrase, répété 3× (YoutubeVideo2)

### 1. Préparer les audios

```bash
cp mes-audios/*.mp3 public/assets/audio2-{1,2,3,4}.mp3
```

### 2. Modifier `src/YoutubeVideo2.tsx`

**Titre & badges** — chercher `IntroTitle` :
- Titre : `Secrétaire Médicale 2` → votre métier
- Badge secteur : `🏥 Santé & Médical` → votre secteur
- Nombre de mots : `📝 65 mots` → votre nombre

**Durées des audios** — chercher `AUDIO_DURATIONS` :

⚠️ **OBLIGATOIRE : mesurer les VRAIES durées avec le parser MP3 :**
```bash
node measure_real_duration.js public/assets/audio4-1.mp3 public/assets/audio4-2.mp3 public/assets/audio4-3.mp3
```
Copier-coller le résultat dans le code :
```ts
const AUDIO_DURATIONS = [8.39, 9.01, 8.78]; // VRAIES durées mesurées
```

🚫 **INTERDIT : estimer les durées ou les deviner. Toujours mesurer.**

**Config des répétitions et pauses** :
```ts
const PLAYS_PER_PHRASE = 3;        // nombre de fois que chaque audio est joué
const PAUSE_BETWEEN_PLAYS = 0;     // 0 = répétitions collées (pas de silence)
const PAUSE_BETWEEN_PHRASES = 5;   // 5 secondes entre chaque bloc
```

**Texte de correction** — chercher `fullText` dans `CorrectionScene`.

**Nombre d'audios** — si différent de 4, ajuster le tableau `AUDIO_DURATIONS` (le reste se calcule automatiquement).

### 3. Exporter

```bash
npx remotion render YoutubeVideo2 ~/Video/ma-dictee-2.mp4
```

---

## Production audio ElevenLabs

**Configuration voix :**
- **Voice ID :** `XByqVlhUMuTzV6xdqf8M`
- **Modèle :** `eleven_v3` (V3 latest generation)
- **Format prompt :** `[slow] Phrase de dictée ici.`

**Format du prompt audio :**
- `[slow]` au début pour ralentir la lecture
- Les **virgules** et **points** doivent être écrits en toutes lettres ("virgule", "point")
- `[short pause]` uniquement **en fin de phrase** (crée un silence naturel de fin)
- 🚫 PAS de `[short pause]` au début — ça crée du silence entre les répétitions

**Exemple prompt V3 CORRECT :**
```
[slow] Les coefficients aérodynamiques virgule que l'ingénieur a analysés en régime transsonique virgule ont été ajustés afin d'optimiser la charge alaire maximale point [short pause]
```

**Règles ponctuation orale :**
- `,` → écrire `virgule` dans le texte
- `.` → écrire `point` dans le texte
- `;` → écrire `point-virgule` dans le texte
- `:` → écrire `deux-points` dans le texte

**Important :**
- Chaque phrase de la dictée = 1 audio séparé
- Thématique définie avec Mathias (ne pas choisir seul)
- Format YoutubeVideo2 : 1 audio = 1 phrase répétée 3x par Remotion

---

## Commandes utiles

```bash
# Mesurer les VRAIES durées audio (OBLIGATOIRE avant export)
node measure_real_duration.js public/assets/audio4-1.mp3 public/assets/audio4-2.mp3 public/assets/audio4-3.mp3

# Ou scanner automatiquement tous les audios
node measure_real_duration.js

# Prévisualiser dans le navigateur
npm run dev
# → http://localhost:3001 → sélectionner la composition

# Exporter
npx remotion render <NomComposition> ~/Video/<nom>.mp4
```

---

## Structure du projet

```
src/
├── Root.tsx              # Déclare toutes les compositions
├── YoutubeVideo.tsx      # Format 1 : 1 audio = 1 partie
├── YoutubeVideo2.tsx     # Format 2 : 1 audio = 1 phrase × 3
├── DicteeProTeaser.tsx   # Teaser marketing 30s (1920×1080)
├── AdVideo.tsx           # Pub courte (1080×1920 vertical)
├── DemoVideo.tsx         # Démo du flow utilisateur
public/assets/
├── audio-*.mp3           # Audios format 1
├── audio2-*.mp3          # Audios format 2
```
