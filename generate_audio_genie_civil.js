const fs = require('fs');
const https = require('https');

const ELEVENLABS_API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';

const phrases = [
  "[slow] Les fondations profondes sur pieux forés virgule que le géotechnicien a dimensionnées après l'étude de sol virgule ont dû être renforcées en raison de la présence d'une nappe phréatique point [short pause]",
  "[slow] Le ferraillage des poutres en béton armé précontraint exige un enrobage minimal virgule dont le respect garantit la durabilité de l'ouvrage face aux agressions extérieures point [short pause]",
  "[slow] L'ingénieur a constaté que les déformations différentielles du tablier virgule provoquées par les charges d'exploitation virgule dépassaient les tolérances admissibles du cahier des charges point [short pause]"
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
    console.log('🏗️ AUDIOS INGÉNIEUR GÉNIE CIVIL');
    for (let i = 0; i < phrases.length; i++) {
        await generateAudio(phrases[i], `public/assets/audio5-${i+1}.mp3`, i+1);
        if (i < phrases.length - 1) await new Promise(r => setTimeout(r, 2000));
    }
    console.log('📏 Mesure des durées :');
    const { getMp3Duration } = require('./measure_real_duration.js');
    const durs = [1,2,3].map(i => getMp3Duration(`public/assets/audio5-${i}.mp3`));
    console.log(`const AUDIO_DURATIONS = [${durs.join(', ')}];`);
}

main();
