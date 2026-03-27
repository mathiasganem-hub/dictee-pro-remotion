const fs = require('fs');
const https = require('https');

const ELEVENLABS_API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';

const phrases = [
  "[slow] L'attaché de presse a veillé à ce que les journalistes accrédités reçoivent l'ensemble des documents relatifs à la conférence virgule y compris les visuels haute définition et les éléments de langage validés point [short pause]",
  "[slow] La charte graphique virgule dont la refonte avait été approuvée par le comité de direction virgule devra être déclinée sur l'ensemble des supports de communication internes et externes point [short pause]",
  "[slow] Bien que le plan média ait été finalisé dans les délais virgule les insertions publicitaires n'ont pas encore été confirmées par les régies concernées point [short pause]"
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
    console.log('📢 AUDIOS CHARGÉ DE COMMUNICATION — NIVEAU 2');
    for (let i = 0; i < phrases.length; i++) {
        await generateAudio(phrases[i], `public/assets/audio10-${i+1}.mp3`, i+1);
        if (i < phrases.length - 1) await new Promise(r => setTimeout(r, 2000));
    }
    const { getMp3Duration } = require('./measure_real_duration.js');
    const durs = [1,2,3].map(i => getMp3Duration(`public/assets/audio10-${i}.mp3`));
    console.log(`const AUDIO_DURATIONS = [${durs.join(', ')}];`);
}

main();
