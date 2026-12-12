import { DALTON, ACTIVITES, PANG, BILAN, MENTION_SYMBOLIQUE } from "./data.js";
import { classement, niveau, NIVEAU_LABEL, who5Pourcentage, planQuatreSemaines } from "./logic.js";

// Génère le PDF du plan. jsPDF est passé en paramètre (chargé depuis cdnjs par l'app).
export function genererPdf(jsPDF, { prenom, answers, who5, priorites, symbolique, moment, bilan }) {
  const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  const M = 20, W = 170, BAS = 280;
  let y = 0;

  const page = () => { doc.addPage(); y = 20; };
  const place = h => { if (y + h > BAS) page(); };
  const titre = (txt, [r, g, b] = [31, 78, 121]) => {
    place(14);
    doc.setFillColor(r, g, b); doc.rect(M, y, W, 7, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(10);
    doc.text(txt, M + 3, y + 5); y += 11;
  };
  const para = (txt, { gras = false, taille = 9, couleur = [50, 50, 50] } = {}) => {
    doc.setTextColor(...couleur); doc.setFont("helvetica", gras ? "bold" : "normal"); doc.setFontSize(taille);
    const lignes = doc.splitTextToSize(txt, W - 6);
    place(lignes.length * 4.5 + 2);
    doc.text(lignes, M + 3, y); y += lignes.length * 4.5 + 2;
  };

  // En-tête
  doc.setFillColor(31, 78, 121); doc.rect(0, 0, 210, 34, "F");
  doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(22);
  doc.text("BRAÑA SANA", 105, 15, { align: "center" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  doc.text(prenom ? `Programme pilote de repos — ${prenom}` : "Programme pilote de repos", 105, 24, { align: "center" });
  doc.setFontSize(9);
  doc.text(`Passage ${moment} · ${new Date().toLocaleDateString("fr-BE")}`, 105, 30, { align: "center" });
  y = 46;

  // Formes de repos
  titre("VOS FORMES DE REPOS (modèle Dalton-Smith, non validé scientifiquement)");
  classement(answers).forEach(x => para(`${x.label} : ${NIVEAU_LABEL[niveau(x.score)]}`));
  y += 3;

  // Bien-être
  const pct = who5Pourcentage(who5);
  titre("VOTRE BIEN-ÊTRE RESSENTI (indice OMS-5)");
  para(`Score : ${pct} / 100 (sur les deux dernières semaines). Ce n'est pas un diagnostic.`);
  y += 3;

  // Plan
  const nom = id => DALTON.find(q => q.id === id)?.label;
  const { semaines, piste } = planQuatreSemaines(priorites, symbolique);
  titre(`VOTRE PLAN DE 4 SEMAINES — priorités : ${priorites.map(nom).join(" et ")}`);
  semaines.forEach(s => {
    para(s.titre, { gras: true, taille: 10, couleur: [31, 78, 121] });
    para(s.consigne);
    s.actions.forEach(a => para(`•  ${a.t}${a.d ? ` (${a.d} min)` : ""}${a.note ? ` — ${a.note}` : ""}`));
    y += 2;
  });

  // Toutes les pratiques des deux priorités, avec les mini-guides
  titre("TOUTES LES PRATIQUES POUR VOS PRIORITÉS");
  const imprimes = new Set();
  priorites.forEach(id => {
    para(nom(id), { gras: true, taille: 10, couleur: [31, 78, 121] });
    ACTIVITES[id].forEach(a => {
      para(`•  ${a.t}${a.d ? ` (${a.d} min)` : ""}`);
      // Un mini-guide partagé entre deux priorités n'est imprimé qu'une fois.
      if ((a.info || a.guide) && !imprimes.has(a.t)) {
        imprimes.add(a.t);
        if (a.info) para(`      ${a.info}`, { couleur: [90, 90, 90] });
        a.guide?.forEach((etape, i) => para(`      ${i + 1}. ${etape}`, { couleur: [90, 90, 90] }));
      }
    });
    y += 2;
  });

  // Deep play fait partie du plan de tout le monde (semaine 3).
  PANG.filter(x => x.info).forEach(x => para(`${x.t} : ${x.info}`, { couleur: [90, 90, 90] }));

  titre("APRÈS CHAQUE ESSAI (à noter en 2 minutes)");
  para("Exercice : ______________________   mieux  /  pareil  /  moins bien");
  para("Un mot : ____________________________________________");
  y += 3;

  // Piste symbolique (option)
  if (piste) {
    titre("OPTION SYMBOLIQUE (à votre demande)", [74, 20, 140]);
    para(MENTION_SYMBOLIQUE, { couleur: [74, 20, 140] });
    piste.forEach(l => para(`•  ${l.source} — ${l.contexte ? `${l.contexte} ` : ""}Piste de repos : ${l.pratique}`));
    y += 2;
  }

  if (BILAN.some(b => bilan?.[b.id])) {
    titre("VOTRE BILAN");
    BILAN.forEach(b => { if (bilan[b.id]) para(`${b.q} ${bilan[b.id]}`); });
    y += 3;
  }

  // Mentions
  titre("À SAVOIR", [90, 90, 90]);
  para("Braña Sana est un projet pilote de bien-être. Il ne remplace ni un avis médical ni un soin. En cas de difficulté durable, parlez-en à votre médecin.");
  para("Le bien-être ressenti est mesuré par l'indice OMS-5. Vos réponses restent sur votre appareil ; le fichier d'export est à vous.");

  doc.save(`profil-repos-${moment}${prenom ? "-" + prenom.toLowerCase().replace(/\s+/g, "-") : ""}.pdf`);
}
