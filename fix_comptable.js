const fs = require('fs');
const { execSync } = require('child_process');

const TSX_PATH = 'src/YoutubeVideo2.tsx';
const ORIGINAL_TSX = fs.readFileSync(TSX_PATH, 'utf8');

const videos = [
  {
    name: "Comptable N1",
    output: "out/dictee_comptable_n1.mp4",
    audioPrefix: "audio15",
    durations: [11.1, 10.79, 13.9],
    titleGold: "Comptable",
    badge: "Comptabilité & Finance",
    titleBar: "Dictée Comptable",
    correction: "Les factures fournisseurs enregistrées au cours du mois de janvier devront être rapprochées des bons de commande correspondants avant la clôture de l'exercice comptable. Le solde du compte client présente un écart de deux mille trois cents euros par rapport au relevé bancaire, et une écriture de régularisation a été passée ce matin. Nous vous prions de bien vouloir transmettre les justificatifs de paiement relatifs aux charges locatives du dernier trimestre, afin que nous puissions procéder à leur comptabilisation."
  },
  {
    name: "Comptable N2",
    output: "out/dictee_comptable_n2.mp4",
    audioPrefix: "audio16",
    durations: [13.04, 9.12, 10.95],
    titleGold: "Comptable",
    badge: "Comptabilité & Finance",
    titleBar: "Dictée Comptable",
    correction: "La provision pour dépréciation des créances douteuses, dont le montant avait été estimé lors de l'arrêté des comptes, devra être réajustée en fonction des derniers encaissements constatés. Bien que le rapprochement bancaire ait été effectué dans les délais impartis, plusieurs opérations de trésorerie n'ont pas encore été lettrées dans le journal auxiliaire. Les immobilisations corporelles acquises au cours de l'exercice précédent doivent faire l'objet d'un calcul d'amortissement conforme au plan comptable général en vigueur."
  }
];

for (const v of videos) {
  console.log(`\n🎬 === ${v.name} ===`);
  console.log(`  Durations: [${v.durations.join(', ')}]`);
  
  let tsx = ORIGINAL_TSX;
  
  // Replace "Agent d'Accueil" title (line ~105)
  tsx = tsx.replace(/Agent d'Accueil/g, v.titleGold);
  
  // Replace badge text (just the text after 📋)
  tsx = tsx.replace(/📋 Accueil & Services/, `📋 ${v.badge}`);
  
  // Replace title bar text
  tsx = tsx.replace(/Dictée Agent d'Accueil/g, v.titleBar);
  
  // Replace durations
  tsx = tsx.replace(
    /const AUDIO_DURATIONS = \[.*?\];/,
    `const AUDIO_DURATIONS = [${v.durations.join(', ')}];`
  );
  
  // Replace audio prefix
  tsx = tsx.replace(
    /audioFile: `assets\/audio\d+-/,
    `audioFile: \`assets/${v.audioPrefix}-`
  );
  
  // Replace correction text
  const corrMatch = tsx.match(/const fullText =\s*\n\s*"([^"]*)";/);
  if (corrMatch) {
    tsx = tsx.replace(corrMatch[0], `const fullText =\n    "${v.correction}";`);
  }
  
  fs.writeFileSync(TSX_PATH, tsx);
  console.log(`  Rendering...`);
  
  execSync(`npx remotion render YoutubeVideo2 ${v.output}`, {
    stdio: 'inherit',
    cwd: '/home/node/.openclaw/workspace/dictee-pro-remotion'
  });
  console.log(`  ✅ ${v.output}`);
}

fs.writeFileSync(TSX_PATH, ORIGINAL_TSX);
console.log('\n✅ TSX restauré. Terminé.');
