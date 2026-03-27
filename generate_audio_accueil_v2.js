const fs = require('fs');
const https = require('https');

const ELEVENLABS_API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';

const levels = [
  {
    name: "NIVEAU 1", prefix: "audio12",
    phrases: [
      "[slow] Suite à votre appel de ce matin virgule je vous confirme que votre rendez-vous avec le service des ressources humaines est fixé au mardi 15 avril à quatorze heures trente point",
      "[slow] Nous avons bien enregistré votre demande de badge visiteur virgule et les documents nécessaires vous seront transmis par courriel avant votre arrivée dans nos locaux point",
      "[slow] Veuillez noter que l'accès au bâtiment B est temporairement fermé pour travaux virgule et que l'ensemble des visiteurs devront se présenter à l'accueil principal situé au rez-de-chaussée point"
    ]
  },
  {
    name: "NIVEAU 2", prefix: "audio13",
    phrases: [
      "[slow] Le planning des salles de réunion a été mis à jour conformément aux disponibilités transmises par chaque service virgule et les créneaux réservés sont désormais consultables sur l'intranet point",
      "[slow] Nous vous informons que la livraison attendue ce jour n'a pas pu être réceptionnée en raison d'un bon de commande incomplet virgule et le fournisseur a été contacté pour régularisation point",
      "[slow] À la suite de l'incident signalé par un visiteur concernant l'ascenseur du bâtiment C virgule une demande d'intervention a été adressée au prestataire de maintenance dès ce matin point"
    ]
  },
  {
    name: "NIVEAU 3", prefix: "audio14",
    phrases: [
      "[slow] Le protocole d'accueil des délégations étrangères virgule dont la mise en place avait été validée par la direction générale virgule prévoit la remise d'un livret d'information bilingue ainsi qu'un accompagnement personnalisé jusqu'au lieu de la réunion point",
      "[slow] Bien que les consignes de sécurité incendie aient été affichées dans l'ensemble des espaces communs virgule il conviendrait de vérifier que les plans d'évacuation correspondent aux modifications architecturales effectuées au cours du dernier trimestre point",
      "[slow] Les statistiques de fréquentation du point d'accueil virgule que nous avions consolidées à la demande du responsable administratif virgule font apparaître une hausse significative du nombre de visiteurs les lundis et vendredis entre neuf heures et onze heures trente point"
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
    const { getMp3Duration } = require('./measure_real_duration.js');
    for (const level of levels) {
        console.log(`\n🏢 AGENT D'ACCUEIL — ${level.name}`);
        for (let i = 0; i < level.phrases.length; i++) {
            await generateAudio(level.phrases[i], `public/assets/${level.prefix}-${i+1}.mp3`, i+1);
            await new Promise(r => setTimeout(r, 2000));
        }
        const durs = [1,2,3].map(i => getMp3Duration(`public/assets/${level.prefix}-${i}.mp3`));
        console.log(`${level.name}: AUDIO_DURATIONS = [${durs.join(', ')}]`);
    }
}

main();
