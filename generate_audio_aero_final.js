const fs = require('fs');
const https = require('https');

const ELEVENLABS_API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';

// Phrases avec ponctuation DITE à voix haute
const phrases = [
  "[slow] L'optimisation de la géométrie des aubes de compresseur a permis d'améliorer les performances du système virgule qu'il a fallu recalculer après plusieurs essais point [short pause]",
  "[slow] Les coefficients aérodynamiques virgule que l'ingénieur a analysés en régime transsonique virgule ont été ajustés afin d'optimiser la charge alaire maximale point [short pause]",
  "[slow] Les matériaux composites carbone-époxy utilisés ont dû être testés pour vérifier qu'ils résistaient bien à la propagation des fissures point [short pause]"
];

async function generateAudio(prompt, outputPath, index) {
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

    console.log(`🎙️ Audio ${index}...`);

    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            if (res.statusCode !== 200) {
                let d = ''; res.on('data', c => d += c); res.on('end', () => reject(new Error(d)));
                return;
            }
            const chunks = [];
            res.on('data', c => chunks.push(c));
            res.on('end', () => {
                fs.writeFileSync(outputPath, Buffer.concat(chunks));
                console.log(`✅ ${outputPath}`);
                resolve();
            });
        });
        req.on('error', reject);
        req.write(JSON.stringify(payload));
        req.end();
    });
}

async function main() {
    console.log('🛩️ AUDIOS AÉRONAUTIQUE — PONCTUATION ORALE + PAUSE FIN');
    for (let i = 0; i < phrases.length; i++) {
        await generateAudio(phrases[i], `public/assets/audio4-${i+1}.mp3`, i+1);
        if (i < phrases.length - 1) await new Promise(r => setTimeout(r, 2000));
    }
    console.log('🎉 Terminé ! Mesure des durées :');
    const { getMp3Duration } = require('./measure_real_duration.js');
    const durs = [1,2,3].map(i => getMp3Duration(`public/assets/audio4-${i}.mp3`));
    console.log(`const AUDIO_DURATIONS = [${durs.join(', ')}];`);
}

main();
