const fs = require('fs');
const https = require('https');

const ELEVENLABS_API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M'; // Voice ID spécifiée par Mathias

const phrases = [
  "L'optimisation de la géométrie des aubes de compresseur permet d'améliorer le rendement isentropique du turboréacteur.",
  "Le calcul de la charge alaire maximale nécessite une analyse des coefficients aérodynamiques en régime transsonique.",
  "La certification des matériaux composites carbone-époxy exige des tests de résistance à la propagation de fissures.",
  "L'intégration des systèmes avioniques dans l'architecture FBW requiert une validation des protocoles ARINC 429."
];

async function generateAudio(text, outputPath, index) {
    // Format V3 avec balises
    const prompt = `[short pause] [slow] ${text}. [short pause]`;
    
    const payload = {
        text: prompt,
        voice_settings: {
            stability: 0.7,      
            similarity_boost: 0.8,
            style: 0.1,          
            use_speaker_boost: true
        },
        model_id: "eleven_v3"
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

    console.log(`🎙️ Génération audio aéronautique ${index}: ${outputPath}`);
    console.log(`📝 Texte V3: "${text}"`);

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
                console.log(`✅ Audio aéronautique généré: ${outputPath}`);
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
    console.log('🛩️ GÉNÉRATION AUDIOS INGÉNIEUR AÉRONAUTIQUE');
    console.log('==========================================');
    console.log(`🎙️ Voice ID: ${VOICE_ID}`);
    console.log(`🔧 MODÈLE: eleven_v3`);
    console.log(`📝 ${phrases.length} phrases aéronautiques`);
    console.log('');
    
    try {
        for (let i = 0; i < phrases.length; i++) {
            const filename = `audio3-${i + 1}.mp3`;
            const outputPath = `public/assets/${filename}`;
            
            await generateAudio(phrases[i], outputPath, i + 1);
            
            if (i < phrases.length - 1) {
                console.log('⏱️ Pause 2s...');
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }
        
        console.log('');
        console.log('🎉 TOUS LES AUDIOS AÉRONAUTIQUE GÉNÉRÉS !');
        console.log('📁 Fichiers dans public/assets/: audio3-1.mp3 à audio3-4.mp3');
        
    } catch (error) {
        console.error('💥 Erreur génération aéronautique:', error.message);
        throw error;
    }
}

if (require.main === module) {
    main();
}

module.exports = { generateAudio };