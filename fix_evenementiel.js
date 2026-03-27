const fs = require('fs');
const { execSync } = require('child_process');

const TSX_PATH = 'src/YoutubeVideo2.tsx';
const ORIGINAL_TSX = fs.readFileSync(TSX_PATH, 'utf8');

let tsx = ORIGINAL_TSX;
tsx = tsx.replace(/Agent d'Accueil/g, "Chef de projet Événementiel");
tsx = tsx.replace(/📋 Accueil & Services/, "📋 Événementiel & Organisation");
tsx = tsx.replace(/Dictée Agent d'Accueil/g, "Dictée Chef de projet");
tsx = tsx.replace(/const AUDIO_DURATIONS = \[.*?\];/, 'const AUDIO_DURATIONS = [14.79, 16.8, 12.77];');
tsx = tsx.replace(/audioFile: `assets\/audio\d+-/, 'audioFile: `assets/audio17-');
const corrMatch = tsx.match(/const fullText =\s*\n\s*"([^"]*)";/);
if (corrMatch) {
  tsx = tsx.replace(corrMatch[0], `const fullText =\n    "Le rétroplanning de la soirée de lancement, dont les échéances avaient été validées par l'ensemble des prestataires, devra être réajusté en raison d'un changement de lieu survenu la semaine dernière. Nous vous confirmons que le devis relatif à la sonorisation et à l'éclairage scénographique a été accepté, et que les conditions de règlement prévoient un acompte de trente pour cent à la signature du bon de commande. Il conviendrait de vérifier que les autorisations préfectorales nécessaires à l'accueil de plus de cinq cents personnes ont bien été déposées dans les délais réglementaires.";`);
}

fs.writeFileSync(TSX_PATH, tsx);
console.log('Rendering...');
execSync('npx remotion render YoutubeVideo2 out/dictee_evenementiel.mp4', { stdio: 'inherit' });
console.log('✅ done');
fs.writeFileSync(TSX_PATH, ORIGINAL_TSX);
console.log('TSX restauré.');
