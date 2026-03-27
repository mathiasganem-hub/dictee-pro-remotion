const fs = require('fs');
const { execSync } = require('child_process');
const { getMp3Duration } = require('./measure_real_duration.js');

const TSX_PATH = 'src/YoutubeVideo2.tsx';
const ORIGINAL_TSX = fs.readFileSync(TSX_PATH, 'utf8');

const videos = [
  {
    name: "Accueil N2",
    output: "out/dictee_agent_accueil_n2_v2.mp4",
    audioPrefix: "audio13",
    audioCount: 3,
    titleGold: "Agent d'Accueil",
    badge: "\u{1F4CB} Accueil & Services",
    titleBar: "Dictée Agent d'Accueil",
    correction: "Le planning des salles de réunion a été mis à jour conformément aux disponibilités transmises par chaque service, et les créneaux réservés sont désormais consultables sur l'intranet. Nous vous informons que la livraison attendue ce jour n'a pas pu être réceptionnée en raison d'un bon de commande incomplet, et le fournisseur a été contacté pour régularisation. À la suite de l'incident signalé par un visiteur concernant l'ascenseur du bâtiment C, une demande d'intervention a été adressée au prestataire de maintenance dès ce matin."
  },
  {
    name: "Accueil N3",
    output: "out/dictee_agent_accueil_n3_v2.mp4",
    audioPrefix: "audio14",
    audioCount: 3,
    titleGold: "Agent d'Accueil",
    badge: "\u{1F4CB} Accueil & Services",
    titleBar: "Dictée Agent d'Accueil",
    correction: "Le protocole d'accueil des délégations étrangères, dont la mise en place avait été validée par la direction générale, prévoit la remise d'un livret d'information bilingue ainsi qu'un accompagnement personnalisé jusqu'au lieu de la réunion. Bien que les consignes de sécurité incendie aient été affichées dans l'ensemble des espaces communs, il conviendrait de vérifier que les plans d'évacuation correspondent aux modifications architecturales effectuées au cours du dernier trimestre. Les statistiques de fréquentation du point d'accueil, que nous avions consolidées à la demande du responsable administratif, font apparaître une hausse significative du nombre de visiteurs les lundis et vendredis entre neuf heures et onze heures trente."
  }
];

for (const v of videos) {
  console.log(`\n🎬 === ${v.name} ===`);
  
  const durations = [];
  for (let i = 1; i <= v.audioCount; i++) {
    const path = `public/assets/${v.audioPrefix}-${i}.mp3`;
    const dur = getMp3Duration(path);
    durations.push(dur);
    console.log(`  ${path} = ${dur}s`);
  }
  
  let tsx = ORIGINAL_TSX;
  tsx = tsx.replace(/Agent d'Accueil/g, v.titleGold);
  tsx = tsx.replace(/📋 Accueil & Services/, v.badge);
  tsx = tsx.replace(/Dictée Agent d'Accueil/g, v.titleBar);
  tsx = tsx.replace(
    /const AUDIO_DURATIONS = \[.*?\];.*$/m,
    `const AUDIO_DURATIONS = [${durations.join(', ')}];`
  );
  tsx = tsx.replace(
    /audioFile: `assets\/audio\d+-\$\{phrase \+ 1\}\.mp3`/,
    `audioFile: \`assets/${v.audioPrefix}-\${phrase + 1}.mp3\``
  );
  
  // Find and replace the correction text
  const corrMatch = tsx.match(/const fullText =\s*\n\s*"([^"]*)";/);
  if (corrMatch) {
    tsx = tsx.replace(corrMatch[0], `const fullText =\n    "${v.correction}";`);
  }
  
  fs.writeFileSync(TSX_PATH, tsx);
  console.log(`  Durations: [${durations.join(', ')}]`);
  console.log(`  Rendering...`);
  
  execSync(`npx remotion render YoutubeVideo2 ${v.output}`, { 
    stdio: 'inherit',
    cwd: '/home/node/.openclaw/workspace/dictee-pro-remotion'
  });
  console.log(`  ✅ ${v.output}`);
}

fs.writeFileSync(TSX_PATH, ORIGINAL_TSX);
console.log('\n✅ TSX restauré. Terminé.');
