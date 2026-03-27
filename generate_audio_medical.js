const https = require('https');
const fs = require('fs');

const API_KEY = 'sk_f2c9c0c0200ad9d90ea79d2d60ef54da8c4090655f2e32ec';
const VOICE_ID = 'XByqVlhUMuTzV6xdqf8M';
const MODEL_ID = 'eleven_v3';

const phrases = {
  // Médecine générale - audio18
  'audio18-1': "[slow] J'ai constaté chez ce patient une asthénie persistante accompagnée de vertiges positionnels virgule et je l'ai orienté vers un confrère oto-rhino-laryngologiste afin de réaliser un bilan vestibulaire complet point",
  'audio18-2': "[slow] Le certificat médical attestant l'inaptitude temporaire au poste de travail a été établi ce jour virgule et un arrêt de travail de quinze jours a été délivré conformément aux recommandations du médecin conseil point",
  'audio18-3': "[slow] L'examen clinique révèle une hypertension artérielle modérée ainsi qu'une hypercholestérolémie virgule et un bilan sanguin complet incluant glycémie à jeun et hémoglobine glyquée a été demandé point",

  // Chirurgie - audio19
  'audio19-1': "[slow] L'intervention chirurgicale consistant en une cholécystectomie par voie cœlioscopique s'est déroulée sans complication virgule et le patient a été transféré en salle de réveil sous surveillance hémodynamique point",
  'audio19-2': "[slow] Le compte rendu opératoire mentionne une résection anastomose du sigmoïde réalisée sous anesthésie générale virgule avec mise en place d'un drainage aspiratif au niveau de la cavité abdominale point",
  'audio19-3': "[slow] Les suites postopératoires ont été marquées par un épisode fébrile à trente-huit virgule cinq virgule et une antibiothérapie par voie intraveineuse a été instaurée après réalisation d'hémocultures point",

  // Pharmacie - audio20
  'audio20-1': "[slow] L'ordonnance prescrit une posologie de cinq cents milligrammes d'amoxicilline trois fois par jour pendant sept jours virgule et le pharmacien a vérifié l'absence d'interaction médicamenteuse avec le traitement antihypertenseur en cours point",
  'audio20-2': "[slow] La délivrance des médicaments stupéfiants est soumise à la réglementation en vigueur virgule et le prescripteur doit impérativement rédiger l'ordonnance sécurisée en toutes lettres conformément aux dispositions du code de la santé publique point",
  'audio20-3': "[slow] Le patient a signalé des effets indésirables de type nausées et céphalées consécutifs à la prise du traitement anti-inflammatoire virgule et une déclaration de pharmacovigilance a été transmise à l'agence régionale de santé point",

  // Radiologie - audio21
  'audio21-1': "[slow] L'examen tomodensitométrique thoraco-abdominal réalisé avec injection de produit de contraste iodé met en évidence une opacité parenchymateuse du lobe inférieur droit évoquant un processus pneumonique point",
  'audio21-2': "[slow] L'imagerie par résonance magnétique cérébrale révèle une lésion hypointense en séquence pondérée virgule et un complément d'exploration par angiographie a été recommandé afin de préciser la nature vasculaire de l'anomalie point",
  'audio21-3': "[slow] Le compte rendu échographique abdominal conclut à une lithiase vésiculaire de douze millimètres sans dilatation des voies biliaires intra-hépatiques virgule et un contrôle à trois mois a été préconisé point"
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
  for (const [name, text] of Object.entries(phrases)) {
    await generateAudio(name, text);
    await new Promise(r => setTimeout(r, 1000));
  }
  console.log('\n✅ 12 audios médicaux générés !');
})();
