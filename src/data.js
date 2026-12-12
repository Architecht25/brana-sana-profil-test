// Contenu du programme pilote Braña Sana : questions, activités à la maison, mentions.
// Rien ici n'est un diagnostic ni un avis médical.

export const FREQ = ["Rarement", "Parfois", "Souvent", "Toujours"]; // valeurs 0 à 3

// Sept formes de repos (Dalton-Smith) : modèle populaire, non validé scientifiquement.
// Deux affirmations courtes par forme, sur les deux dernières semaines.
export const DALTON = [
  { id: "physique", emoji: "🌿", label: "Physique",
    items: ["J'ai eu du mal à récupérer physiquement, même après une nuit de sommeil.", "Mon corps m'a semblé tendu ou lourd."] },
  { id: "mental", emoji: "🧠", label: "Mental",
    items: ["Mes pensées ont tourné en boucle, j'ai eu du mal à me déconnecter.", "J'ai eu du mal à me concentrer ou à garder le fil."] },
  { id: "emotionnel", emoji: "💛", label: "Émotionnel",
    items: ["Je me suis senti(e) très sollicité(e) par les émotions des autres.", "J'ai eu du mal à dire non ou à dire ce que je ressentais."] },
  { id: "social", emoji: "👥", label: "Social",
    items: ["Je me suis senti(e) vidé(e) après des moments avec d'autres personnes.", "J'ai manqué de moments avec des personnes qui me font du bien."] },
  { id: "sensoriel", emoji: "👁️", label: "Sensoriel",
    items: ["Les écrans, les notifications ou le bruit m'ont fatigué(e).", "J'ai eu du mal à me retrouver dans le calme."] },
  { id: "creatif", emoji: "🎨", label: "Créatif",
    items: ["J'ai eu peu de moments pour créer, jouer ou m'émerveiller.", "J'ai eu le sentiment de tourner en rond."] },
  { id: "spirituel", emoji: "✨", label: "Spirituel",
    items: ["J'ai eu du mal à sentir du sens dans ce que je fais.", "J'ai manqué de moments pour me relier à ce qui compte pour moi (nature, silence, valeurs)."] },
];

// Indice de bien-être OMS-5 (WHO-5), version française, 2 dernières semaines.
// À vérifier : conditions d'utilisation de l'échelle avant tout usage public.
export const WHO5_ITEMS = [
  "Je me suis senti(e) bien et de bonne humeur.",
  "Je me suis senti(e) calme et tranquille.",
  "Je me suis senti(e) plein(e) d'énergie et vigoureux(se).",
  "Je me suis réveillé(e) en me sentant frais(che) et dispos(e).",
  "Ma vie quotidienne a été remplie de choses qui m'intéressent.",
];
export const WHO5_SCALE = ["Jamais", "De temps en temps", "Moins de la moitié du temps", "Plus de la moitié du temps", "La plupart du temps", "Tout le temps"]; // valeurs 0 à 5

// Activités faisables chez soi (durée en minutes).
// Proposé sous trois formes de repos : sensoriel, mental et spirituel.
const BAIN_DE_FORET = { t: "Bain de forêt (mini-guide)", info: "Le shinrin-yoku, né au Japon, est une immersion lente en forêt, attentive aux sens. Ce n'est pas une randonnée. Des études observent moins de tension à court terme ; l'effet placebo peut y contribuer.", d: 60, guide: [
  "Choisissez un bois ou un parc que vous connaissez, et prévenez quelqu'un si vous y allez seul(e).",
  "Téléphone en mode avion ou rangé. Pas de distance ni de performance à atteindre.",
  "Arrêtez-vous à l'entrée : trois respirations, puis avancez très lentement.",
  "Un sens à la fois, quelques minutes chacun : ce que vous entendez, voyez, sentez, touchez (sans rien goûter).",
  "Asseyez-vous 10 minutes au même endroit et laissez venir.",
  "En sortant, notez en une phrase ce qui vous reste. Restez sur les chemins et regardez si vous avez des tiques.",
] };

export const ACTIVITES = {
  physique: [
    { t: "Étirements doux au réveil", d: 10 },
    { t: "Yoga doux (cours ou vidéo), sans forcer", info: "Des postures simples et lentes, avec la respiration, sans chercher la performance. Des études suggèrent que le yoga peut améliorer le sommeil, avec des preuves encore fragiles. Arrêtez en cas de douleur.", d: 15 },
    { t: "NSDR / yoga nidra : suivre un enregistrement, allongé(e)", info: "NSDR veut dire « repos profond sans sommeil » : allongé(e), on suit une voix qui guide l'attention à travers le corps et la respiration. Le terme recouvre notamment le yoga nidra, et des études sur celui-ci observent une baisse du stress et de l'anxiété.", d: 20 },
    { t: "Douche ou bain chaud, sans rien faire d'autre", d: 20 },
    { t: "Marche lente dehors, sans écran", d: 20 },
    { t: "Coucher à heure fixe, 3 soirs dans la semaine", d: 0 },
  ],
  mental: [
    { t: "Cohérence cardiaque : inspirer 5 s, expirer 5 s", info: "Une respiration lente et régulière, environ six cycles par minute, assis(e). Ce qu'on cherche : se poser quelques minutes. Arrêtez si la tête tourne.", d: 5 },
    { t: "Écrire 5 lignes de ce qui tourne dans la tête, avant le coucher", d: 5 },
    { t: "Pause sans programme (niksen) : regarder par la fenêtre", info: "Niksen est un mot néerlandais pour « ne rien faire », sans but ni écran. Ce qu'on cherche : laisser l'esprit vagabonder sans rien produire.", d: 15 },
    { t: "Méditation de pleine conscience : suivre sa respiration, assis(e)", info: "Porter son attention sur la respiration et y revenir, sans se juger, chaque fois que l'esprit part. Ce qu'on cherche : remarquer ses pensées sans les suivre.", d: 10 },
    { t: "Méditation guidée « balayage du corps » (body scan)", info: "Une voix vous fait passer en revue le corps, zone par zone, pour sentir sans rien changer. Ce qu'on cherche : quitter un moment le fil des pensées.", d: 15 },
    { t: "Demi-journée de silence, chez soi ou dehors (facultatif)", d: 0 },
    BAIN_DE_FORET,
  ],
  emotionnel: [
    { t: "Écrire une chose difficile et une chose qui a fait du bien aujourd'hui", d: 5 },
    { t: "Appeler une personne de confiance, sans but précis", d: 15 },
    { t: "Dire non à une demande qui pèse", d: 0 },
    { t: "Un moment de douceur choisi (tisane, musique, bain)", d: 20 },
  ],
  social: [
    { t: "Un repas partagé, sans écran, avec un thème de conversation", d: 45 },
    { t: "Voir une personne qui ressource, pas qui épuise", d: 60 },
    { t: "Décliner une rencontre qui pèse, sans se justifier", d: 0 },
    { t: "Un moment seul(e) choisi, sans obligation", d: 30 },
  ],
  sensoriel: [
    { t: "Notifications coupées", d: 120 },
    BAIN_DE_FORET,
    { t: "Soirée sans lumière artificielle, ou observer le ciel étoilé", d: 30 },
    { t: "Une heure sans écran en soirée", d: 60 },
    { t: "Marche dans un lieu calme (parc, forêt), sans casque", d: 30 },
    { t: "Yeux fermés, dans le calme", d: 5 },
  ],
  creatif: [
    { t: "Dessiner, écrire ou cuisiner sans but", d: 20 },
    { t: "Contempler un paysage, assis(e), sans rien faire", d: 30 },
    { t: "Noter un moment d'émerveillement et ce qui l'a provoqué", d: 5 },
    { t: "Une sortie dans un lieu qui inspire", d: 60 },
    { t: "Un atelier manuel (bricolage, jardinage, cuisine)", d: 60 },
    { t: "Écouter un album en entier, sans rien faire d'autre", d: 40 },
  ],
  spirituel: [
    { t: "Silence ou méditation", d: 5 },
    { t: "Écrire ce qui a eu du sens cette semaine", d: 10 },
    { t: "Observer la nature sans but", d: 20 },
    { t: "Un geste utile pour quelqu'un, sans attendre de retour", d: 15 },
    BAIN_DE_FORET,
  ],
};

export const FICHE_ESSAI = [
  "Pratique et durée réelle",
  "Ce qui a marché",
  "Ce qui n'a pas marché",
  "Je la garde : oui / non",
  "Énergie et humeur après",
];

export const INTERET = ["Pas du tout", "Un peu", "Beaucoup"];

// Formes de repos volontaire, d'après Pang (marche, sieste) et le « deep play ».
export const PANG = [
  { id: "marche", t: "Marche volontaire", d: 30, note: "Dehors, sans écran ni objectif de performance." },
  { id: "sieste", t: "Sieste courte ou pause allongée", d: 20, note: "Sans culpabiliser ; si le sommeil ne vient pas, le calme suffit." },
  { id: "deep", t: "Deep play", info: "Un jeu sérieux : une activité qui absorbe entièrement, demande un effort et fait plaisir. Ce qu'on cherche : penser à autre chose qu'au travail.", d: 60, note: "Une activité absorbante, exigeante mais plaisante, loin du travail (sport, atelier manuel, instrument)." },
];

// Option symbolique : jamais une recommandation de santé.
export const MENTION_SYMBOLIQUE =
  "La numérologie et le Human Design ne reposent sur aucune preuve scientifique. " +
  "Ils sont proposés comme pistes de réflexion et de jeu, pas comme conseils de santé. " +
  "Votre plan de base n'en dépend pas : vous pouvez les ignorer sans rien perdre.";

// Contexte du chemin de vie. Les « talents » et le « besoin » reprennent, en version courte et
// reformulée, l'approche de numerostrat (livre « Numérologie » de Lydie Castells et Didier
// Durandy). Les « pratiques » de repos sont des pistes à valider avec la grille numérologie ×
// repos de la séance S10.
export const CONTEXTE_CHEMIN =
  "Le chemin de vie se calcule avec la date de naissance complète : jour, mois et année s'additionnent, " +
  "puis le total se réduit à un seul chiffre (sauf 11, 22 et 33). Dans l'approche de Castells et Durandy, " +
  "c'est la « 1ère racine » : elle décrit des talents naturels et un besoin essentiel à nourrir. " +
  "C'est une lecture symbolique, pas une mesure.";

export const NUMEROLOGIE = {
  1: { talents: "l'autonomie et l'énergie", besoin: "être dans l'action", pratique: "Une marche seul(e), un moment d'écriture" },
  2: { talents: "l'accompagnement et la douceur", besoin: "être en binôme", pratique: "Cohérence cardiaque, un temps dans la nature" },
  3: { talents: "l'expression et la création", besoin: "apporter de la nouveauté", pratique: "Écriture libre, dessin ou musique" },
  4: { talents: "la persévérance et le goût de construire", besoin: "bâtir pas à pas", pratique: "Une sieste structurée, une déconnexion planifiée" },
  5: { talents: "l'adaptation et l'indépendance", besoin: "de variété", pratique: "Silence intentionnel, une soirée sans écran" },
  6: { talents: "le sens des responsabilités et du soin", besoin: "d'harmonie", pratique: "Un temps en forêt, une création libre" },
  7: { talents: "la réflexion et l'originalité", besoin: "de transmettre", pratique: "Solitude contemplative, méditation" },
  8: { talents: "la combativité et le goût de bâtir", besoin: "de réalisation", pratique: "Du sport suivi d'une vraie décompression" },
  9: { talents: "l'ouverture et l'engagement", besoin: "de comprendre le monde", pratique: "Une demi-journée sans écran, dans la nature" },
  11: { talents: "l'intuition et l'accompagnement", besoin: "de se surpasser", pratique: "Silence, espace dépouillé, nature" },
  22: { talents: "l'intuition et le goût de bâtir en grand", besoin: "de se surpasser", pratique: "Se déconnecter du projet en cours, une sieste" },
  33: { talents: null, besoin: null, pratique: "Un temps de retrait, une pratique contemplative" }, // pas de texte dans numerostrat
};

export const HD_TYPES = [
  { value: "generateur", label: "Générateur", pratique: "Se dépenser dans ce qui plaît, puis une pause courte" },
  { value: "gen_manifesteur", label: "Générateur Manifesteur", pratique: "Alterner action et pauses courtes" },
  { value: "manifesteur", label: "Manifesteur", pratique: "Un temps de retrait régulier, en prévenant l'entourage" },
  { value: "projecteur", label: "Projecteur", pratique: "Des moments seul(e) pour se vider des autres" },
  { value: "reflecteur", label: "Réflecteur", pratique: "Soigner le lieu et le calme autour de soi" },
];
