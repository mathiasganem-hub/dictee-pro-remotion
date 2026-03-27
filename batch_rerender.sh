#!/bin/bash
set -e
cd /home/node/.openclaw/workspace/dictee-pro-remotion

# Helper function
render_video() {
    local durations="$1" audio_prefix="$2" title="$3" badge="$4" correction="$5" output="$6" word_count="$7"
    
    # Update TSX
    sed -i "s/const AUDIO_DURATIONS = \[.*\]/const AUDIO_DURATIONS = [$durations]/" src/YoutubeVideo2.tsx
    sed -i "s|audioPrefix = \"audio[0-9]*-\"|audioPrefix = \"$audio_prefix\"|" src/YoutubeVideo2.tsx 2>/dev/null || true
    
    echo "🎬 Rendering: $output"
    npx remotion render YoutubeVideo2 "out/$output"
    echo "✅ Done: $output"
}

# We need to do sed replacements for each video manually since the TSX has hardcoded values

# === COMM N3 ===
echo "=== COMM N3 ==="
sed -i \
  -e 's/\[13.74, 15.52, 8.23\]/[11.99, 12.54, 12.38]/g' \
  -e 's/audio10-/audio11-/g' \
  src/YoutubeVideo2.tsx
sed -i "s|L'attaché de presse a veillé.*les régies concernées\.|Les retombées presse que nous avions escomptées à la suite du lancement, et dont l'impact avait été sous-estimé par nos partenaires, ont largement dépassé les objectifs fixés dans le plan de communication annuel. Il eût été préférable que le communiqué fût relu par l'ensemble des parties prenantes avant sa diffusion, afin d'éviter les inexactitudes qui ont suscité la polémique. Les indicateurs de performance, notamment le taux d'engagement et la portée organique, révèlent que les contenus publiés sur les réseaux sociaux n'ont pas atteint les seuils escomptés.|g" src/YoutubeVideo2.tsx
npx remotion render YoutubeVideo2 out/dictee_charge_comm_n3_v2.mp4
echo "✅ COMM N3 done"

# === ASSISTANTE ADMIN N1 ===
echo "=== ASSISTANTE ADMIN N1 ==="
sed -i \
  -e 's/Chargé de Communication/Assistante Administrative/g' \
  -e 's/Dictée Chargé de Communication/Dictée Assistante Administrative/g' \
  -e "s/📋 Communication \& Médias/📋 Administration \& Secrétariat/" \
  -e 's/\[11.99, 12.54, 12.38\]/[10.48, 9.51, 13.66]/g' \
  -e 's/audio11-/audio6-/g' \
  src/YoutubeVideo2.tsx
sed -i "s|Les retombées presse.*les seuils escomptés\.|Suite à votre demande, je vous transmets en pièce jointe le compte rendu de la réunion du 12 mars, ainsi que le planning prévisionnel des congés pour le deuxième trimestre. Le courrier recommandé adressé au fournisseur a été expédié ce matin, et l'accusé de réception vous sera transmis dès sa réception par le service courrier. Nous vous rappelons que les notes de frais du mois en cours doivent être déposées avant le vendredi 28, accompagnées de l'ensemble des justificatifs originaux.|g" src/YoutubeVideo2.tsx
npx remotion render YoutubeVideo2 out/dictee_assistante_admin_n1_v2.mp4
echo "✅ ADMIN N1 done"

# === ASSISTANTE ADMIN N2 ===
echo "=== ASSISTANTE ADMIN N2 ==="
sed -i \
  -e 's/\[10.48, 9.51, 13.66\]/[10.71, 15.52, 10.29]/g' \
  -e 's/audio6-/audio7-/g' \
  src/YoutubeVideo2.tsx
sed -i "s|Suite à votre demande.*justificatifs originaux\.|La procédure de classement des archives, dont la mise à jour avait été confiée au service administratif, devra être achevée avant la fin du mois afin de respecter les obligations légales de conservation des documents. Les fournitures de bureau commandées auprès de notre prestataire habituel n'ont pas été livrées dans les délais convenus, et une relance a été adressée au responsable commercial ce matin. Il conviendrait de vérifier que l'ensemble des collaborateurs ont bien pris connaissance de la note de service relative aux nouvelles modalités de télétravail.|g" src/YoutubeVideo2.tsx
npx remotion render YoutubeVideo2 out/dictee_assistante_admin_n2_v2.mp4
echo "✅ ADMIN N2 done"

# === ASSISTANTE ADMIN N3 (4 phrases) ===
echo "=== ASSISTANTE ADMIN N3 ==="
sed -i \
  -e 's/\[10.71, 15.52, 10.29\]/[11.02, 10.14, 11.42, 14.71]/g' \
  -e 's/audio7-/audio8-/g' \
  src/YoutubeVideo2.tsx
sed -i "s|La procédure de classement.*nouvelles modalités de télétravail\.|Le procès-verbal de la réunion du comité d'entreprise, que nous avions rédigé conformément aux dispositions du code du travail, a été transmis à l'ensemble des représentants du personnel. Les demandes de remboursement qui n'auraient pas été accompagnées des justificatifs requis seront systématiquement rejetées par le service comptabilité. Bien que les aménagements du poste d'accueil aient été validés par la direction, leur mise en œuvre nécessite l'intervention préalable du service technique. Il est impératif que chaque assistant administratif vérifie quotidiennement la boîte aux lettres électronique du service, afin qu'aucune demande urgente ne reste sans réponse au-delà de vingt-quatre heures.|g" src/YoutubeVideo2.tsx
npx remotion render YoutubeVideo2 out/dictee_assistante_admin_n3_v2.mp4
echo "✅ ADMIN N3 done"

# === AGENT ACCUEIL N1 ===
echo "=== AGENT ACCUEIL N1 ==="
sed -i \
  -e "s/Assistante Administrative/Agent d'Accueil/g" \
  -e "s/Dictée Assistante Administrative/Dictée Agent d'Accueil/g" \
  -e "s/📋 Administration \& Secrétariat/📋 Accueil \& Services/" \
  -e 's/\[11.02, 10.14, 11.42, 14.71\]/[11.76, 9.01, 11.18]/g' \
  -e 's/audio8-/audio12-/g' \
  src/YoutubeVideo2.tsx
sed -i "s|Le procès-verbal de la réunion.*vingt-quatre heures\.|Suite à votre appel de ce matin, je vous confirme que votre rendez-vous avec le service des ressources humaines est fixé au mardi 15 avril à quatorze heures trente. Nous avons bien enregistré votre demande de badge visiteur, et les documents nécessaires vous seront transmis par courriel avant votre arrivée dans nos locaux. Veuillez noter que l'accès au bâtiment B est temporairement fermé pour travaux, et que l'ensemble des visiteurs devront se présenter à l'accueil principal situé au rez-de-chaussée.|g" src/YoutubeVideo2.tsx
npx remotion render YoutubeVideo2 out/dictee_agent_accueil_n1_v2.mp4
echo "✅ ACCUEIL N1 done"

# === AGENT ACCUEIL N2 ===
echo "=== AGENT ACCUEIL N2 ==="
sed -i \
  -e 's/\[11.76, 9.01, 11.18\]/[14.13, 11.83, 9.82]/g' \
  -e 's/audio12-/audio13-/g' \
  src/YoutubeVideo2.tsx
sed -i "s|Suite à votre appel de ce matin.*situé au rez-de-chaussée\.|Le planning des salles de réunion a été mis à jour conformément aux disponibilités transmises par chaque service, et les créneaux réservés sont désormais consultables sur l'intranet. Nous vous informons que la livraison attendue ce jour n'a pas pu être réceptionnée en raison d'un bon de commande incomplet, et le fournisseur a été contacté pour régularisation. À la suite de l'incident signalé par un visiteur concernant l'ascenseur du bâtiment C, une demande d'intervention a été adressée au prestataire de maintenance dès ce matin.|g" src/YoutubeVideo2.tsx
npx remotion render YoutubeVideo2 out/dictee_agent_accueil_n2_v2.mp4
echo "✅ ACCUEIL N2 done"

# === AGENT ACCUEIL N3 ===
echo "=== AGENT ACCUEIL N3 ==="
sed -i \
  -e 's/\[14.13, 11.83, 9.82\]/[15.18, 12.46, 20.06]/g' \
  -e 's/audio13-/audio14-/g' \
  src/YoutubeVideo2.tsx
sed -i "s|Le planning des salles de réunion.*dès ce matin\.|Le protocole d'accueil des délégations étrangères, dont la mise en place avait été validée par la direction générale, prévoit la remise d'un livret d'information bilingue ainsi qu'un accompagnement personnalisé jusqu'au lieu de la réunion. Bien que les consignes de sécurité incendie aient été affichées dans l'ensemble des espaces communs, il conviendrait de vérifier que les plans d'évacuation correspondent aux modifications architecturales effectuées au cours du dernier trimestre. Les statistiques de fréquentation du point d'accueil, que nous avions consolidées à la demande du responsable administratif, font apparaître une hausse significative du nombre de visiteurs les lundis et vendredis entre neuf heures et onze heures trente.|g" src/YoutubeVideo2.tsx
npx remotion render YoutubeVideo2 out/dictee_agent_accueil_n3_v2.mp4
echo "✅ ACCUEIL N3 done"

echo ""
echo "🎉 TOUTES LES 7 VIDÉOS RENDUES !"
ls -la out/*_v2.mp4
