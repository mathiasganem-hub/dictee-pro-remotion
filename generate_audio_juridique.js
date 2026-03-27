const https = require('https');
const fs = require('fs');

const API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';
const MODEL_ID = 'eleven_v3';

const phrases = {
  'audio22-1': "[slow] La mise en demeure adressée au débiteur par lettre recommandée avec accusé de réception est restée sans effet virgule et une assignation en référé a été déposée auprès du tribunal judiciaire compétent point",
  'audio22-2': "[slow] Les conclusions récapitulatives ont été signifiées à la partie adverse dans les délais impartis par le calendrier de procédure virgule et les pièces justificatives numérotées ont été versées au dossier conformément aux dispositions du code de procédure civile point",
  'audio22-3': "[slow] Le procès-verbal de l'assemblée générale extraordinaire virgule dont la convocation avait été adressée aux actionnaires quinze jours avant la tenue de la séance virgule devra être déposé au greffe du tribunal de commerce dans un délai d'un mois point",
  'audio23-1': "[slow] L'ordonnance de non-conciliation rendue par le juge aux affaires familiales a fixé les mesures provisoires relatives à la résidence des enfants et à la contribution alimentaire due par le conjoint défaillant point",
  'audio23-2': "[slow] Bien que la clause résolutoire insérée au bail commercial ait été invoquée par le bailleur virgule le preneur a sollicité des délais de grâce auprès du juge de l'exécution en produisant les justificatifs de sa situation financière point",
  'audio23-3': "[slow] Les statuts de la société par actions simplifiée virgule paraphés et signés par l'ensemble des associés fondateurs virgule ont été enregistrés auprès du service des impôts des entreprises avant leur publication au bulletin officiel des annonces civiles et commerciales point"
};

function generateAudio(name, text) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ text, model_id: MODEL_ID, voice_settings: { stability: 0.5, similarity_boost: 0.75 } });
    const options = {
      hostname: 'api.elevenlabs.io', path: '/v1/text-to-speech/' + VOICE_ID, method: 'POST',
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
  for (const [name, text] of Object.entries(phrases)) { await generateAudio(name, text); await new Promise(r=>setTimeout(r,1000)); }
  console.log('\n✅ 6 audios juridiques générés !');
})();
