const https = require('https');
const fs = require('fs');

const API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';
const MODEL_ID = 'eleven_v3';

const phrases = {
  'audio15-1': "[slow] Les factures fournisseurs enregistrées au cours du mois de janvier devront être rapprochées des bons de commande correspondants avant la clôture de l'exercice comptable point",
  'audio15-2': "[slow] Le solde du compte client présente un écart de deux mille trois cents euros par rapport au relevé bancaire virgule et une écriture de régularisation a été passée ce matin point",
  'audio15-3': "[slow] Nous vous prions de bien vouloir transmettre les justificatifs de paiement relatifs aux charges locatives du dernier trimestre virgule afin que nous puissions procéder à leur comptabilisation point",
  'audio16-1': "[slow] La provision pour dépréciation des créances douteuses virgule dont le montant avait été estimé lors de l'arrêté des comptes virgule devra être réajustée en fonction des derniers encaissements constatés point",
  'audio16-2': "[slow] Bien que le rapprochement bancaire ait été effectué dans les délais impartis virgule plusieurs opérations de trésorerie n'ont pas encore été lettrées dans le journal auxiliaire point",
  'audio16-3': "[slow] Les immobilisations corporelles acquises au cours de l'exercice précédent doivent faire l'objet d'un calcul d'amortissement conforme au plan comptable général en vigueur point"
};

function generateAudio(name, text) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      text: text,
      model_id: MODEL_ID,
      voice_settings: { stability: 0.5, similarity_boost: 0.75 }
    });

    const options = {
      hostname: 'api.elevenlabs.io',
      path: '/v1/text-to-speech/' + VOICE_ID,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': API_KEY,
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        let body = '';
        res.on('data', c => body += c);
        res.on('end', () => reject(new Error(`${res.statusCode}: ${body}`)));
        return;
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        const path = `public/assets/${name}.mp3`;
        fs.writeFileSync(path, buf);
        console.log(`✅ ${name}.mp3 (${(buf.length/1024).toFixed(1)} KB)`);
        resolve();
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

(async () => {
  const entries = Object.entries(phrases);
  for (const [name, text] of entries) {
    await generateAudio(name, text);
  }
  console.log('\\n✅ 6 audios générés !');
})();
