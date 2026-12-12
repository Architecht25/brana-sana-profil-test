import { DALTON, ACTIVITES, PANG, NUMEROLOGIE, HD_TYPES } from "./data.js";

// ─── Chemin de vie (« 1ère racine ») ───────────────────────────────────────
// Même méthode que numerostrat (Numerology::Calculator.first_root) : on additionne le jour,
// le mois et l'année, puis on réduit en s'arrêtant sur 11, 22 ou 33.
export function calcLifeNumber(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return null;
  let sum = d + m + y;
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = String(sum).split("").map(Number).reduce((a, b) => a + b, 0);
  }
  return sum;
}

// ─── Scores ────────────────────────────────────────────────────────────────

// answers : { physique: [0..3, 0..3], ... } ; score par forme = somme (0 à 6).
export function scoreDalton(answers) {
  return DALTON.map((q, ordre) => {
    const [a, b] = answers[q.id] ?? [];
    if (a === undefined || b === undefined) return null;
    return { id: q.id, label: q.label, emoji: q.emoji, score: a + b, ordre };
  });
}

export function isComplete(answers) {
  return scoreDalton(answers).every(Boolean);
}

export function niveau(score) {
  if (score >= 4) return "priorite";
  if (score >= 2) return "attention";
  return "solide";
}

export const NIVEAU_LABEL = {
  priorite: "À nourrir en premier",
  attention: "À surveiller",
  solide: "Ressource solide",
};

// Classement du plus fort besoin au plus faible ; à égalité, l'ordre du questionnaire.
export function classement(answers) {
  return scoreDalton(answers)
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.ordre - b.ordre);
}

// Deux priorités proposées ; le testeur peut les changer.
export function prioritesParDefaut(answers) {
  return classement(answers).slice(0, 2).map(x => x.id);
}

// OMS-5 : somme des 5 réponses (0 à 25) × 4 = pourcentage (0 à 100).
export function who5Pourcentage(items) {
  if (!items || items.length !== 5 || items.some(v => v === undefined || v === null)) return null;
  return items.reduce((a, b) => a + b, 0) * 4;
}

// Sous 52 %, on invite à en parler. Ce n'est pas un diagnostic.
export function who5Bas(pct) {
  return pct !== null && pct < 52;
}

// ─── Plan de 4 semaines ────────────────────────────────────────────────────

export function planQuatreSemaines(priorites, symbolique) {
  const [p1, p2] = priorites;
  const A1 = ACTIVITES[p1] ?? [];
  const A2 = ACTIVITES[p2] ?? A1;
  const label = id => DALTON.find(q => q.id === id)?.label ?? id;
  const pick = (A, i) => A[i % A.length];

  const semaines = [
    {
      titre: "Semaine 1 · Observer",
      consigne: `Deux petites pratiques pour votre première priorité (${label(p1)}). Après chacune, 30 secondes dans votre carnet : « Je l'ai fait ». En fin de semaine (J7) : re-test court.`,
      actions: [pick(A1, 0), pick(A1, 1)],
    },
    {
      titre: "Semaine 2 · Installer",
      consigne: `On garde ce qui a fait du bien et on ajoute la seconde priorité (${label(p2)}).`,
      actions: [pick(A1, 0), pick(A1, 2), pick(A2, 0)],
    },
    {
      titre: "Semaine 3 · Les formes de repos volontaire",
      consigne: "Une marche, une sieste ou une pause, et un moment de deep play (d'après Pang). Ce sont des repos actifs : choisis, pas subis.",
      actions: [...PANG.map(p => ({ t: p.t, d: p.d, note: p.note, info: p.info })), pick(A2, 1)],
    },
    {
      titre: "Semaine 4 · Choisir ce qu'on garde",
      consigne: "Gardez 2 ou 3 pratiques qui vous ont fait du bien, laissez le reste. Re-test final à J28.",
      actions: [pick(A1, 3), pick(A2, 3)],
    },
  ];

  const piste = pisteSymbolique(symbolique);
  return { semaines, piste };
}

// Phrase de contexte lisible pour un chemin de vie ; null si le nombre est inconnu.
export function contexteChemin(n) {
  const c = NUMEROLOGIE[n];
  if (!c) return null;
  if (!c.talents) return "Pas de texte de lecture pour ce nombre pour l'instant.";
  return `Talents naturels : ${c.talents}. Besoin essentiel : ${c.besoin}.`;
}

export function pisteSymbolique(symbolique) {
  if (!symbolique?.actif) return null;
  const lignes = [];
  const num = NUMEROLOGIE[symbolique.lifeNumber];
  if (num) lignes.push({ source: `Numérologie · chemin de vie ${symbolique.lifeNumber}`, contexte: contexteChemin(symbolique.lifeNumber), pratique: num.pratique });
  const hd = HD_TYPES.find(t => t.value === symbolique.hdType);
  if (hd) lignes.push({ source: `Human Design · ${hd.label}`, pratique: hd.pratique });
  return lignes.length ? lignes : null;
}

// ─── Export / import et comparaison ────────────────────────────────────────

export function construireFichier({ moment, prenom, answers, who5, priorites, symbolique, interet, carnet, bilan }) {
  return {
    app: "brana-sana-pilote",
    version: 1,
    moment, // "J0" | "J7" | "J28"
    date: new Date().toISOString().slice(0, 10),
    prenom,
    dalton: answers,
    who5,
    priorites,
    symbolique: symbolique?.actif
      ? { actif: true, lifeNumber: symbolique.lifeNumber ?? null, hdType: symbolique.hdType ?? null }
      : { actif: false },
    // Intérêt déclaré pour les deux thématiques symboliques (null = sans réponse).
    interet: { numerologie: interet?.numerologie ?? null, humanDesign: interet?.humanDesign ?? null },
    carnet: carnet ?? [],
    bilan: bilan ?? {},
  };
}

// Vérifie un fichier lu ; renvoie un message d'erreur ou null.
export function verifierFichier(f) {
  if (!f || f.app !== "brana-sana-pilote") return "Ce fichier n'est pas un fichier Braña Sana.";
  if (f.version !== 1) return "Version de fichier inconnue.";
  if (!f.dalton || !isComplete(f.dalton)) return "Le fichier est incomplet.";
  if (who5Pourcentage(f.who5) === null) return "Le fichier est incomplet (bien-être).";
  return null;
}

// Écarts entre un passage précédent et le passage actuel.
// Pour les formes de repos, un score plus bas = moins de besoin ressenti.
export function comparer(avant, maintenant) {
  const formes = DALTON.map(q => {
    const a = (avant.dalton[q.id] ?? []).reduce((x, y) => x + y, 0);
    const b = (maintenant.dalton[q.id] ?? []).reduce((x, y) => x + y, 0);
    return { id: q.id, label: q.label, emoji: q.emoji, avant: a, maintenant: b, ecart: b - a };
  });
  const wa = who5Pourcentage(avant.who5);
  const wb = who5Pourcentage(maintenant.who5);
  return { formes, who5: { avant: wa, maintenant: wb, ecart: wb - wa } };
}

// Carnet : essais regroupés par exercice, ceux qui ont le plus souvent fait du bien en premier.
export function bilanCarnet(carnet) {
  const par = new Map();
  carnet.forEach(e => {
    const b = par.get(e.exercice) ?? { exercice: e.exercice, total: 0, mieux: 0 };
    b.total += 1;
    if (e.ressenti === "mieux") b.mieux += 1;
    par.set(e.exercice, b);
  });
  return [...par.values()].sort((a, b) => b.mieux - a.mieux || b.total - a.total);
}
