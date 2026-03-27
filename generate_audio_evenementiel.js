const https = require('https');
const fs = require('fs');

const API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';
const MODEL_ID = 'eleven_v3';

const phrases = {
  'audio17-1': "[slow] Le rétroplanning de la soirée de lancement virgule dont les échéances avaient été validées par l'ensemble des prestataires virgule devra être réajusté en raison d'un changement de lieu survenu la semaine dernière point",
  'audio17-2': "[slow] Nous vous confirmons que le devis relatif à la sonorisation et à l'éclairage scénographique a été accepté virgule et que les conditions de règlement prévoient un acompte de trente pour cent à la signature du bon de commande point",
  'audio17-3': "[slow] Il conviendrait de vérifier que les autorisations préfectorales nécessaires à l'accueil de plus de cinq cents personnes ont bien été déposées dans les délais réglementaires point"
};

function generateAudio(name, text) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      text, model_id: MODEL_ID,
      voice_settings: { stability: 0.5, similarity_boost: 0.75 }
    });
    const options = {
      hostname: 'api.elevenlabs.io',
      path: '/v1/text-to-speech/' + VOICE_ID,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': API_KEY, 'Content-Length': Buffer.byteLength(data) }
    };
    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) { let b=''; res.on('data',c=>b+=c); res.on('end',()=>reject(new Error(res.statusCode+': '+b))); return; }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => { const buf = Buffer.concat(chunks); fs.writeFileSync(`public/assets/${name}.mp3`, buf); console.log(`✅ ${name}.mp3 (${(buf.length/1024).toFixed(1)} KB)`); resolve(); });
    });
    req.on('error', reject); req.write(data); req.end();
  });
}

(async () => {
  for (const [name, text] of Object.entries(phrases)) await generateAudio(name, text);
  console.log('✅ 3 audios générés !');
})();
