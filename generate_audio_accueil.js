const fs = require('fs');
const https = require('https');

const ELEVENLABS_API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';

const levels = [
  {
    name: "NIVEAU 1", prefix: "audio12",
    phrases: [
      "[slow] Veuillez patienter quelques instants virgule je vais vérifier si votre interlocuteur est disponible et vous orienter vers le service concerné point [short pause]",
      "[slow] Le registre des visiteurs doit être renseigné à chaque entrée virgule et les badges d'accès temporaires remis conformément aux consignes de sécurité en vigueur point [short pause]",
      "[slow] Nous vous prions de bien vouloir vous munir d'une pièce d'identité en cours de validité virgule afin que nous puissions procéder à votre enregistrement dans les meilleurs délais point [short pause]"
    ]
  },
  {
    name: "NIVEAU 2", prefix: "audio13",
    phrases: [
      "[slow] La procédure d'accueil des prestataires extérieurs virgule mise à jour par le responsable de la sécurité virgule impose désormais une vérification systématique des habilitations avant toute intervention point [short pause]",
      "[slow] En cas d'affluence au point d'accueil virgule il convient de prioriser les rendez-vous confirmés et d'orienter les visiteurs spontanés vers la borne d'enregistrement automatique point [short pause]",
      "[slow] Les réclamations formulées par les usagers doivent être consignées dans le cahier prévu à cet effet virgule puis transmises au responsable de site sous quarante-huit heures point [short pause]"
    ]
  },
  {
    name: "NIVEAU 3", prefix: "audio14",
    phrases: [
      "[slow] Bien que les aménagements de l'espace d'accueil aient été conçus pour fluidifier la circulation des visiteurs virgule certaines configurations événementielles nécessitent une réorganisation temporaire du dispositif point [short pause]",
      "[slow] Il est impératif que chaque agent d'accueil maîtrise les procédures d'évacuation virgule dont la connaissance approfondie garantit la sécurité de l'ensemble des personnes présentes dans l'établissement point [short pause]",
      "[slow] Les statistiques de fréquentation virgule que nous avions compilées à la demande de la direction virgule révèlent une augmentation significative des flux aux heures d'ouverture et de fermeture point [short pause]"
    ]
  }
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
    for (const level of levels) {
        console.log(`\n🏢 AGENT D'ACCUEIL — ${level.name}`);
        for (let i = 0; i < level.phrases.length; i++) {
            await generateAudio(level.phrases[i], `public/assets/${level.prefix}-${i+1}.mp3`, i+1);
            await new Promise(r => setTimeout(r, 2000));
        }
        const { getMp3Duration } = require('./measure_real_duration.js');
        const durs = [1,2,3].map(i => getMp3Duration(`public/assets/${level.prefix}-${i}.mp3`));
        console.log(`${level.name}: const AUDIO_DURATIONS = [${durs.join(', ')}];`);
    }
}

main();
