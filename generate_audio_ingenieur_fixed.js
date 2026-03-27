const fs = require('fs');
const https = require('https');

const ELEVENLABS_API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M'; // Voice ID spécifiée par Mathias

const phrases = [
  "L'analyse des contraintes mécaniques révèle une déformation plastique au niveau de l'assemblage boulonné.",
  "Le coefficient de sécurité appliqué aux pièces usinées doit respecter les tolérances dimensionnelles spécifiées.",
  "Les propriétés mécaniques de l'acier inoxydable permettent d'optimiser la résistance à la fatigue des composants.",
  "L'étude de faisabilité industrielle nécessite une validation par éléments finis des contraintes thermiques."
];

async function generateAudio(text, outputPath, index) {
    const prompt = `[short pause] [slow] ${text} point.[short pause]`;
    
    const payload = {
        text: prompt,
        voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true
        },
        model_id: "eleven_multilingual_v2"
    };

    const options = {
        hostname: 'api.elevenlabs.io',
        path: `/v1/text-to-speech/${VOICE_ID}`,
        method: 'POST',
        headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': ELEVENLABS_API_KEY
        }
    };

    console.log(`🎙️ Génération audio ${index}: ${outputPath}`);
    console.log(`📝 Texte: "${text}"`);

    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            console.log(`Status: ${res.statusCode}`);
            
            if (res.statusCode !== 200) {
                let errorData = '';
                res.on('data', chunk => errorData += chunk);
                res.on('end', () => {
                    console.error('Error response:', errorData);
                    reject(new Error(`API Error: ${res.statusCode} - ${errorData}`));
                });
                return;
            }

            const chunks = [];
            res.on('data', chunk => chunks.push(chunk));
            res.on('end', () => {
                const audioBuffer = Buffer.concat(chunks);
                fs.writeFileSync(outputPath, audioBuffer);
                console.log(`✅ Audio généré: ${outputPath}`);
                resolve(outputPath);
            });
        });

        req.on('error', (e) => {
            console.error(`Request error: ${e.message}`);
            reject(e);
        });

        req.write(JSON.stringify(payload));
        req.end();
    });
}

async function main() {
    console.log('🎬 GÉNÉRATION AUDIOS DICTÉE INGÉNIEUR MÉCANIQUE');
    console.log('================================================');
    console.log(`🎙️ Voice ID: ${VOICE_ID}`);
    console.log(`📝 ${phrases.length} phrases à générer`);
    console.log('');
    
    try {
        for (let i = 0; i < phrases.length; i++) {
            const filename = `audio2-${i + 1}.mp3`;
            const outputPath = `public/assets/${filename}`;
            
            await generateAudio(phrases[i], outputPath, i + 1);
            
            // Pause entre les requêtes
            if (i < phrases.length - 1) {
                console.log('⏱️ Pause 2s...');
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }
        
        console.log('');
        console.log('🎉 TOUS LES AUDIOS GÉNÉRÉS !');
        console.log('📁 Fichiers créés dans public/assets/:');
        console.log('   - audio2-1.mp3, audio2-2.mp3, audio2-3.mp3, audio2-4.mp3');
        
    } catch (error) {
        console.error('💥 Erreur lors de la génération:', error.message);
        throw error;
    }
}

if (require.main === module) {
    main();
}

module.exports = { generateAudio };