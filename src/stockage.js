// Tout reste sur l'appareil (localStorage) : rien n'est envoyé à un serveur.
const ETAT = "brana-sana-etat";
const CARNET = "brana-sana-carnet";

function lire(cle) {
  try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; }
}
function ecrire(cle, valeur) {
  try { localStorage.setItem(cle, JSON.stringify(valeur)); return true; } catch { return false; }
}

export const lireEtat = () => {
  const e = lire(ETAT);
  return e?.version === 1 && e.answers && e.priorites ? e : null;
};
export const garderEtat = etat => ecrire(ETAT, { version: 1, ...etat });
export const lireCarnet = () => { const c = lire(CARNET); return Array.isArray(c) ? c : []; };
export const garderCarnet = c => ecrire(CARNET, c);
export function toutEffacer() {
  try { localStorage.removeItem(ETAT); localStorage.removeItem(CARNET); } catch { /* stockage indisponible */ }
}
