const fs = require('fs');
const { execSync } = require('child_process');

const TSX_PATH = 'src/YoutubeVideo2.tsx';
const ORIGINAL_TSX = fs.readFileSync('src/YoutubeVideo2.tsx.original', 'utf8');

const videos = [
  {
    name: "Secrétaire Juridique N1",
    output: "out/dictee_juridique_n1.mp4",
    audioPrefix: "audio22",
    durations: [14.86, 15.83, 16.22],
    titleGold: "Secrétaire Juridique",
    badge: "Juridique & Droit",
    titleBar: "Dictée Secrétaire Juridique",
    correction: "La mise en demeure adressée au débiteur par lettre recommandée avec accusé de réception est restée sans effet, et une assignation en référé a été déposée auprès du tribunal judiciaire compétent. Les conclusions récapitulatives ont été signifiées à la partie adverse dans les délais impartis par le calendrier de procédure, et les pièces justificatives numérotées ont été versées au dossier conformément aux dispositions du code de procédure civile. Le procès-verbal de l'assemblée générale extraordinaire, dont la convocation avait été adressée aux actionnaires quinze jours avant la tenue de la séance, devra être déposé au greffe du tribunal de commerce dans un délai d'un mois."
  },
  {
    name: "Secrétaire Juridique N2",
    output: "out/dictee_juridique_n2.mp4",
    audioPrefix: "audio23",
    durations: [11.18, 16.38, 18.39],
    titleGold: "Secrétaire Juridique",
    badge: "Juridique & Droit",
    titleBar: "Dictée Secrétaire Juridique",
    correction: "L'ordonnance de non-conciliation rendue par le juge aux affaires familiales a fixé les mesures provisoires relatives à la résidence des enfants et à la contribution alimentaire due par le conjoint défaillant. Bien que la clause résolutoire insérée au bail commercial ait été invoquée par le bailleur, le preneur a sollicité des délais de grâce auprès du juge de l'exécution en produisant les justificatifs de sa situation financière. Les statuts de la société par actions simplifiée, paraphés et signés par l'ensemble des associés fondateurs, ont été enregistrés auprès du service des impôts des entreprises avant leur publication au bulletin officiel des annonces civiles et commerciales."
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
console.log('\n✅ TSX restauré. 2 vidéos juridiques terminées.');
