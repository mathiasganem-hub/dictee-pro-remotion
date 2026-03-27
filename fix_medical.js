const fs = require('fs');
const { execSync } = require('child_process');

const TSX_PATH = 'src/YoutubeVideo2.tsx';
const ORIGINAL_TSX = fs.readFileSync('src/YoutubeVideo2.tsx.original', 'utf8');

const videos = [
  {
    name: "Médecine générale",
    output: "out/dictee_medecine_generale.mp4",
    audioPrefix: "audio18",
    durations: [12.96, 13.19, 12.62],
    titleGold: "Médecine Générale",
    badge: "Santé & Médecine",
    titleBar: "Dictée Médecine Générale",
    correction: "J'ai constaté chez ce patient une asthénie persistante accompagnée de vertiges positionnels, et je l'ai orienté vers un confrère oto-rhino-laryngologiste afin de réaliser un bilan vestibulaire complet. Le certificat médical attestant l'inaptitude temporaire au poste de travail a été établi ce jour, et un arrêt de travail de quinze jours a été délivré conformément aux recommandations du médecin conseil. L'examen clinique révèle une hypertension artérielle modérée ainsi qu'une hypercholestérolémie, et un bilan sanguin complet incluant glycémie à jeun et hémoglobine glyquée a été demandé."
  },
  {
    name: "Chirurgie",
    output: "out/dictee_chirurgie.mp4",
    audioPrefix: "audio19",
    durations: [12.46, 13.82, 11.26],
    titleGold: "Chirurgie",
    badge: "Santé & Médecine",
    titleBar: "Dictée Chirurgie",
    correction: "L'intervention chirurgicale consistant en une cholécystectomie par voie cœlioscopique s'est déroulée sans complication, et le patient a été transféré en salle de réveil sous surveillance hémodynamique. Le compte rendu opératoire mentionne une résection anastomose du sigmoïde réalisée sous anesthésie générale, avec mise en place d'un drainage aspiratif au niveau de la cavité abdominale. Les suites postopératoires ont été marquées par un épisode fébrile à trente-huit virgule cinq, et une antibiothérapie par voie intraveineuse a été instaurée après réalisation d'hémocultures."
  },
  {
    name: "Pharmacie",
    output: "out/dictee_pharmacie.mp4",
    audioPrefix: "audio20",
    durations: [13.98, 14.05, 15.99],
    titleGold: "Pharmacie",
    badge: "Santé & Médecine",
    titleBar: "Dictée Pharmacie",
    correction: "L'ordonnance prescrit une posologie de cinq cents milligrammes d'amoxicilline trois fois par jour pendant sept jours, et le pharmacien a vérifié l'absence d'interaction médicamenteuse avec le traitement antihypertenseur en cours. La délivrance des médicaments stupéfiants est soumise à la réglementation en vigueur, et le prescripteur doit impérativement rédiger l'ordonnance sécurisée en toutes lettres conformément aux dispositions du code de la santé publique. Le patient a signalé des effets indésirables de type nausées et céphalées consécutifs à la prise du traitement anti-inflammatoire, et une déclaration de pharmacovigilance a été transmise à l'agence régionale de santé."
  },
  {
    name: "Radiologie",
    output: "out/dictee_radiologie.mp4",
    audioPrefix: "audio21",
    durations: [14.47, 12.62, 14.24],
    titleGold: "Radiologie",
    badge: "Santé & Médecine",
    titleBar: "Dictée Radiologie",
    correction: "L'examen tomodensitométrique thoraco-abdominal réalisé avec injection de produit de contraste iodé met en évidence une opacité parenchymateuse du lobe inférieur droit évoquant un processus pneumonique. L'imagerie par résonance magnétique cérébrale révèle une lésion hypointense en séquence pondérée, et un complément d'exploration par angiographie a été recommandé afin de préciser la nature vasculaire de l'anomalie. Le compte rendu échographique abdominal conclut à une lithiase vésiculaire de douze millimètres sans dilatation des voies biliaires intra-hépatiques, et un contrôle à trois mois a été préconisé."
  }
];

for (const v of videos) {
  console.log(`\n🎬 === ${v.name} ===`);
  console.log(`  Durations: [${v.durations.join(', ')}]`);
  
  let tsx = ORIGINAL_TSX;
  tsx = tsx.replace(/Agent d'Accueil/g, v.titleGold);
  tsx = tsx.replace(/📋 Accueil & Services/, `📋 ${v.badge}`);
  tsx = tsx.replace(/Dictée Agent d'Accueil/g, v.titleBar);
  tsx = tsx.replace(/const AUDIO_DURATIONS = \[.*?\];/, `const AUDIO_DURATIONS = [${v.durations.join(', ')}];`);
  tsx = tsx.replace(/audioFile: `assets\/audio\d+-/, `audioFile: \`assets/${v.audioPrefix}-`);
  const corrMatch = tsx.match(/const fullText =\s*\n\s*"([^"]*)";/);
  if (corrMatch) tsx = tsx.replace(corrMatch[0], `const fullText =\n    "${v.correction}";`);
  
  fs.writeFileSync(TSX_PATH, tsx);
  console.log(`  Rendering...`);
  execSync(`npx remotion render YoutubeVideo2 ${v.output}`, { stdio: 'inherit', cwd: '/home/node/.openclaw/workspace/dictee-pro-remotion' });
  console.log(`  ✅ ${v.output}`);
}

fs.writeFileSync(TSX_PATH, ORIGINAL_TSX);
console.log('\n✅ TSX restauré. 4 vidéos médicales terminées.');
