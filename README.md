# DictéePro Remotion - Génération de Vidéos YouTube

## 📋 Projet

Système automatisé de création de vidéos YouTube de dictées professionnelles pour DictéePro.fr, utilisant Remotion et ElevenLabs.

## 🎯 Fonctionnalités

- **Génération automatique de vidéos de dictées** par métier (médical, juridique, comptable, etc.)
- **Audio professionnel** via ElevenLabs (Voice ID: `XByqVlhUMuTzV6xdqf8M`)
- **2 formats de vidéo** : 1 audio par partie ou 1 audio par phrase répété 3x
- **Scripts batch** pour génération en masse
- **Mesure automatique des durées audio** MP3
- **Templates personnalisables** par secteur d'activité

## 🚀 Utilisation

### Installation

```bash
npm install
```

### Génération d'une vidéo

1. **Préparer les audios** (via ElevenLabs ou fournis)
2. **Modifier le template** (voir HOW-TO.md)
3. **Exporter la vidéo** :

```bash
# Format 1 : 1 audio = 1 partie
npx remotion render YoutubeVideo ~/Videos/ma-dictee.mp4

# Format 2 : 1 audio = 1 phrase × 3
npx remotion render YoutubeVideo2 ~/Videos/ma-dictee.mp4
```

### Scripts utiles

```bash
# Mesurer les durées audio (obligatoire)
node measure_real_duration.js public/assets/audio*.mp3

# Génération batch par métier
node fix_juridique2.js    # Génère 2 vidéos juridiques
node fix_medical.js       # Génère 4 vidéos médicales
node fix_comptable.js     # Génère 3 vidéos comptables
```

## 📁 Structure

```
src/
├── YoutubeVideo.tsx      # Template format 1
├── YoutubeVideo2.tsx     # Template format 2  
├── DicteeProTeaser.tsx   # Teaser marketing
└── ...

public/assets/
├── audio-*.mp3           # Audios format 1
├── audio2-*.mp3          # Audios format 2
└── ...

Scripts/
├── fix_*.js              # Génération batch par métier
├── generate_audio_*.js   # Scripts ElevenLabs
├── measure_real_duration.js
└── batch_rerender.sh
```

## 🎨 Métiers supportés

- **Secrétaire Médicale** (4 vidéos)
- **Secrétaire Juridique** (2 vidéos) 
- **Secrétaire Comptable** (3 vidéos)
- **Assistant Commercial** (3 vidéos)
- **Ingénieur Aéronautique** (1 vidéo)
- **Génie Civil** (1 vidéo)
- **Événementiel** (1 vidéo)

## 📋 Format des dictées

- **Durée** : 30-60 secondes par partie
- **Niveau** : Professionnel adapté au métier
- **Ponctuation** : Énoncée oralement ("virgule", "point")
- **Style** : `[slow]` + pauses naturelles
- **Qualité** : Voice ID ElevenLabs premium

## 🔧 Configuration

### Variables d'environnement (optionnel)
```bash
export GOOGLE_CLIENT_ID="your-google-oauth-client-id"
export GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
```

### ElevenLabs
- **Voice ID** : `XByqVlhUMuTzV6xdqf8M`
- **Modèle** : `eleven_v3` (dernière génération)

### Export
- **Format export** : MP4 1080p
- **Durée finale** : 3-5 minutes par vidéo

## 📚 Documentation

Voir `HOW-TO.md` pour les instructions détaillées de création de nouvelles vidéos.

## 🎥 Rendu

Les vidéos finales incluent :
- **Intro** avec titre et badge métier
- **4 parties de dictée** avec timing précis  
- **Correction complète** avec texte affiché
- **Outro** avec CTA DictéePro

---

**Développé par l'équipe DictéePro • Henry (agent IA) • Mars 2026**