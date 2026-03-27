const fs = require('fs');
const https = require('https');

const ELEVENLABS_API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';

// 1 seul prompt = 3 phrases, chacune répétée 3 fois
const prompt = `[slow] Le communiqué de presse relatif au lancement du nouveau produit virgule que nous avions rédigé en concertation avec la direction virgule a été diffusé à l'ensemble des médias partenaires point [short pause]

[slow] Le communiqué de presse relatif au lancement du nouveau produit virgule que nous avions rédigé en concertation avec la direction virgule a été diffusé à l'ensemble des médias partenaires point [short pause]

[slow] Le communiqué de presse relatif au lancement du nouveau produit virgule que nous avions rédigé en concertation avec la direction virgule a été diffusé à l'ensemble des médias partenaires point [short pause]

[slow] La stratégie éditoriale définie pour le premier trimestre prévoit la publication de contenus ciblés sur les réseaux sociaux virgule afin d'accroître la visibilité de la marque auprès des publics prioritaires point [short pause]

[slow] La stratégie éditoriale définie pour le premier trimestre prévoit la publication de contenus ciblés sur les réseaux sociaux virgule afin d'accroître la visibilité de la marque auprès des publics prioritaires point [short pause]

[slow] La stratégie éditoriale définie pour le premier trimestre prévoit la publication de contenus ciblés sur les réseaux sociaux virgule afin d'accroître la visibilité de la marque auprès des publics prioritaires point [short pause]

[slow] Les retombées médiatiques de la conférence de presse virgule dont l'analyse quantitative et qualitative a été confiée à notre prestataire virgule seront présentées lors du prochain comité de pilotage point [short pause]

[slow] Les retombées médiatiques de la conférence de presse virgule dont l'analyse quantitative et qualitative a été confiée à notre prestataire virgule seront présentées lors du prochain comité de pilotage point [short pause]

[slow] Les retombées médiatiques de la conférence de presse virgule dont l'analyse quantitative et qualitative a été confiée à notre prestataire virgule seront présentées lors du prochain comité de pilotage point [short pause]`;

async function generateAudio() {
    const payload = {
        text: prompt,
        voice_settings: { stability: 0.7, similarity_boost: 0.8, style: 0.1, use_speaker_boost: true },
        model_id: "eleven_v3"
    };
    const options = {
        hostname: 'api.elevenlabs.io',
        path: `/v1/text-to-speech/${VOICE_ID}`,
        method: 'POST',
        headers: { 'Accept': 'audio/mpeg', 'Content-Type': 'application/json', 'xi-api-key': ELEVENLABS_API_KEY }
    };
    console.log('🎙️ Génération audio unique — Chargé de communication (3 phrases x 3 reps)...');
    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            if (res.statusCode !== 200) {
                let d = ''; res.on('data', c => d += c); res.on('end', () => { console.error('❌', d); reject(new Error(d)); });
                return;
            }
            const chunks = [];
            res.on('data', c => chunks.push(c));
            res.on('end', () => {
                const outputPath = 'public/assets/audio_comm_full.mp3';
                fs.writeFileSync(outputPath, Buffer.concat(chunks));
                console.log(`✅ ${outputPath}`);
                const { getMp3Duration } = require('./measure_real_duration.js');
                const dur = getMp3Duration(outputPath);
                console.log(`📏 Durée totale: ${dur}s`);
                resolve();
            });
        });
        req.on('error', reject);
        req.write(JSON.stringify(payload));
        req.end();
    });
}

generateAudio();
