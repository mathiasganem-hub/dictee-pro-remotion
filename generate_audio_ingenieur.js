const fetch = require('node-fetch');
const fs = require('fs');

// Configuration ElevenLabs
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';
const API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';

const phrases = [
  "L'analyse des contraintes mécaniques révèle une déformation plastique au niveau de l'assemblage boulonné.",
  "Le coefficient de sécurité appliqué aux pièces usinées doit respecter les tolérances dimensionnelles spécifiées.",
  "Les propriétés mécaniques de l'acier inoxydable permettent d'optimiser la résistance à la fatigue des composants.",
  "L'étude de faisabilité industrielle nécessite une validation par éléments finis des contraintes thermiques."
];

async function generateAudio(text, filename) {
  console.log(`🎙️ Génération audio : ${filename}`);
  
  const prompt = `[short pause] [slow] ${text} point.[short pause]`;
  
  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': API_KEY
      },
      body: JSON.stringify({
        text: prompt,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true
        }
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    fs.writeFileSync(`public/assets/${filename}`, buffer);
    console.log(`✅ Audio généré : ${filename}`);
    
    return filename;
    
  } catch (error) {
    console.error(`❌ Erreur génération ${filename}:`, error.message);
    throw error;
  }
}

async function generateAllAudios() {
  console.log('🎬 GÉNÉRATION AUDIOS DICTÉE INGÉNIEUR MÉCANIQUE');
  console.log('================================================');
  
  if (!API_KEY) {
    throw new Error('ELEVENLABS_API_KEY non définie dans l\'environnement');
  }
  
  console.log(`🎙️ Voice ID: ${VOICE_ID}`);
  console.log(`📝 ${phrases.length} phrases à générer`);
  console.log('');
  
  for (let i = 0; i < phrases.length; i++) {
    const filename = `audio2-${i + 1}.mp3`;
    console.log(`📋 Phrase ${i + 1}: "${phrases[i]}"`);
    
    await generateAudio(phrases[i], filename);
    
    // Pause entre les requêtes
    if (i < phrases.length - 1) {
      console.log('⏱️ Pause 2s...');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  
  console.log('');
  console.log('🎉 TOUS LES AUDIOS GÉNÉRÉS !');
  console.log('📁 Fichiers créés : audio2-1.mp3, audio2-2.mp3, audio2-3.mp3, audio2-4.mp3');
}

generateAllAudios()
  .then(() => {
    console.log('✅ Génération terminée avec succès !');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Erreur lors de la génération :', error.message);
    process.exit(1);
  });