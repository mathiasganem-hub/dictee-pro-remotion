const fs = require('fs');
const { execSync } = require('child_process');
const { getMp3Duration } = require('./measure_real_duration.js');

const TSX_PATH = 'src/YoutubeVideo2.tsx';
const ORIGINAL_TSX = fs.readFileSync(TSX_PATH, 'utf8');

const videos = [
  {
    name: "Comm N1",
    output: "out/dictee_charge_comm_n1_v2.mp4",
    audioPrefix: "audio9",
    audioCount: 3,
    titleGold: "Chargé de Communication",
    badge: "📋 Communication & Médias",
    titleBar: "Dictée Chargé de Communication",
    correction: "Le communiqué de presse relatif au lancement du nouveau produit, que nous avions rédigé en concertation avec la direction, a été diffusé à l'ensemble des médias partenaires. La stratégie éditoriale définie pour le premier trimestre prévoit la publication de contenus ciblés sur les réseaux sociaux, afin d'accroître la visibilité de la marque auprès des publics prioritaires. Les retombées médiatiques de la conférence de presse, dont l'analyse quantitative et qualitative a été confiée à notre prestataire, seront présentées lors du prochain comité de pilotage."
  },
  {
    name: "Comm N2",
    output: "out/dictee_charge_comm_n2_v2.mp4",
    audioPrefix: "audio10",
    audioCount: 3,
    titleGold: "Chargé de Communication",
    badge: "📋 Communication & Médias",
    titleBar: "Dictée Chargé de Communication",
    correction: "L'attaché de presse a veillé à ce que les journalistes accrédités reçoivent l'ensemble des documents relatifs à la conférence, y compris les visuels haute définition et les éléments de langage validés. La charte graphique, dont la refonte avait été approuvée par le comité de direction, devra être déclinée sur l'ensemble des supports de communication internes et externes. Bien que le plan média ait été finalisé dans les délais, les insertions publicitaires n'ont pas encore été confirmées par les régies concernées."
  },
  {
    name: "Comm N3",
    output: "out/dictee_charge_comm_n3_v2.mp4",
    audioPrefix: "audio11",
    audioCount: 3,
    titleGold: "Chargé de Communication",
    badge: "📋 Communication & Médias",
    titleBar: "Dictée Chargé de Communication",
    correction: "Les retombées presse que nous avions escomptées à la suite du lancement, et dont l'impact avait été sous-estimé par nos partenaires, ont largement dépassé les objectifs fixés dans le plan de communication annuel. Il eût été préférable que le communiqué fût relu par l'ensemble des parties prenantes avant sa diffusion, afin d'éviter les inexactitudes qui ont suscité la polémique. Les indicateurs de performance, notamment le taux d'engagement et la portée organique, révèlent que les contenus publiés sur les réseaux sociaux n'ont pas atteint les seuils escomptés."
  },
  {
    name: "Admin N1",
    output: "out/dictee_assistante_admin_n1_v2.mp4",
    audioPrefix: "audio6",
    audioCount: 3,
    titleGold: "Assistante Administrative",
    badge: "📋 Administration & Secrétariat",
    titleBar: "Dictée Assistante Administrative",
    correction: "Veuillez trouver ci-joint le compte rendu de la réunion hebdomadaire, dont les décisions ont été validées par l'ensemble des participants présents. Les notes de frais annexées au bordereau d'envoi ont été vérifiées, et les pièces justificatives manquantes devront être fournies sous quarante-huit heures. La convocation à l'assemblée générale, accompagnée de l'ordre du jour et du procès-verbal précédent, a été envoyée à l'ensemble des collaborateurs concernés."
  },
  {
    name: "Admin N2",
    output: "out/dictee_assistante_admin_n2_v2.mp4",
    audioPrefix: "audio7",
    audioCount: 3,
    titleGold: "Assistante Administrative",
    badge: "📋 Administration & Secrétariat",
    titleBar: "Dictée Assistante Administrative",
    correction: "Il est impératif que les documents contractuels soient paraphés et transmis au service juridique avant que les signataires ne quittent les locaux. Le procès-verbal de la réunion extraordinaire, dont les annexes ont été jointes au dossier, devra être approuvé par l'ensemble des membres du comité de direction. Bien que les réclamations aient été enregistrées dans les délais impartis, certaines pièces complémentaires n'ont toujours pas été réceptionnées par notre service."
  },
  {
    name: "Admin N3",
    output: "out/dictee_assistante_admin_n3_v2.mp4",
    audioPrefix: "audio8",
    audioCount: 4,
    titleGold: "Assistante Administrative",
    badge: "📋 Administration & Secrétariat",
    titleBar: "Dictée Assistante Administrative",
    correction: "Les modifications que la directrice adjointe a souhaitées, et qu'elle avait elle-même suggérées lors du comité précédent, n'ont finalement pas été intégrées au document définitif. Quoique les délais de traitement aient été considérablement raccourcis, il conviendrait néanmoins que chaque correspondance soit relue avant son expédition. Les procurations dûment signées, que nous avions reçues en recommandé avec accusé de réception, se sont avérées non conformes aux exigences réglementaires en vigueur. Nous vous saurions gré de bien vouloir nous retourner les exemplaires paraphés, accompagnés des pièces justificatives requises, dans les meilleurs délais."
  },
  {
    name: "Accueil N1",
    output: "out/dictee_agent_accueil_n1_v2.mp4",
    audioPrefix: "audio12",
    audioCount: 3,
    titleGold: "Agent d'Accueil",
    badge: "📋 Accueil & Services",
    titleBar: "Dictée Agent d'Accueil",
    correction: "Suite à votre appel de ce matin, je vous confirme que votre rendez-vous avec le service des ressources humaines est fixé au mardi 15 avril à quatorze heures trente. Nous avons bien enregistré votre demande de badge visiteur, et les documents nécessaires vous seront transmis par courriel avant votre arrivée dans nos locaux. Veuillez noter que l'accès au bâtiment B est temporairement fermé pour travaux, et que l'ensemble des visiteurs devront se présenter à l'accueil principal situé au rez-de-chaussée."
  },
  {
    name: "Accueil N2",
    output: "out/dictee_agent_accueil_n2_v2.mp4",
    audioPrefix: "audio13",
    audioCount: 3,
    titleGold: "Agent d'Accueil",
    badge: "📋 Accueil & Services",
    titleBar: "Dictée Agent d'Accueil",
    correction: "Le planning des salles de réunion a été mis à jour conformément aux disponibilités transmises par chaque service, et les créneaux réservés sont désormais consultables sur l'intranet. Nous vous informons que la livraison attendue ce jour n'a pas pu être réceptionnée en raison d'un bon de commande incomplet, et le fournisseur a été contacté pour régularisation. À la suite de l'incident signalé par un visiteur concernant l'ascenseur du bâtiment C, une demande d'intervention a été adressée au prestataire de maintenance dès ce matin."
  },
  {
    name: "Accueil N3",
    output: "out/dictee_agent_accueil_n3_v2.mp4",
    audioPrefix: "audio14",
    audioCount: 3,
    titleGold: "Agent d'Accueil",
    badge: "📋 Accueil & Services",
    titleBar: "Dictée Agent d'Accueil",
    correction: "Le protocole d'accueil des délégations étrangères, dont la mise en place avait été validée par la direction générale, prévoit la remise d'un livret d'information bilingue ainsi qu'un accompagnement personnalisé jusqu'au lieu de la réunion. Bien que les consignes de sécurité incendie aient été affichées dans l'ensemble des espaces communs, il conviendrait de vérifier que les plans d'évacuation correspondent aux modifications architecturales effectuées au cours du dernier trimestre. Les statistiques de fréquentation du point d'accueil, que nous avions consolidées à la demande du responsable administratif, font apparaître une hausse significative du nombre de visiteurs les lundis et vendredis entre neuf heures et onze heures trente."
  }
];

for (const v of videos) {
  console.log(`\n🎬 === ${v.name} ===`);
  
  // Measure real durations
  const durations = [];
  for (let i = 1; i <= v.audioCount; i++) {
    const path = `public/assets/${v.audioPrefix}-${i}.mp3`;
    const dur = getMp3Duration(path);
    durations.push(dur);
    console.log(`  ${path} = ${dur}s`);
  }
  
  // Start from original TSX each time
  let tsx = ORIGINAL_TSX;
  
  // Replace title gold text
  tsx = tsx.replace(/Agent d'Accueil/g, v.titleGold);
  
  // Replace badge
  tsx = tsx.replace(/📋 Accueil & Services/, v.badge);
  
  // Replace title bar text  
  tsx = tsx.replace(/Dictée Agent d'Accueil/g, v.titleBar);
  
  // Replace audio durations
  tsx = tsx.replace(
    /const AUDIO_DURATIONS = \[.*?\];.*$/m,
    `const AUDIO_DURATIONS = [${durations.join(', ')}];`
  );
  
  // Replace audio prefix
  tsx = tsx.replace(
    /audioFile: `assets\/audio\d+-\$\{phrase \+ 1\}\.mp3`/,
    `audioFile: \`assets/${v.audioPrefix}-\${phrase + 1}.mp3\``
  );
  
  // Replace correction text
  tsx = tsx.replace(
    /const fullText =\s*\n\s*"[^"]*";/,
    `const fullText =\n    "${v.correction}";`
  );
  
  // Write and render
  fs.writeFileSync(TSX_PATH, tsx);
  console.log(`  Durations: [${durations.join(', ')}]`);
  console.log(`  Rendering...`);
  
  try {
    execSync(`npx remotion render YoutubeVideo2 ${v.output}`, { 
      stdio: 'inherit',
      cwd: '/home/node/.openclaw/workspace/dictee-pro-remotion'
    });
    console.log(`  ✅ ${v.output}`);
  } catch (e) {
    console.error(`  ❌ FAILED: ${v.name}`);
  }
}

// Restore original
fs.writeFileSync(TSX_PATH, ORIGINAL_TSX);
console.log('\n🎉 TERMINÉ - TSX restauré');
