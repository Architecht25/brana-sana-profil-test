// Dates du programme (format AAAA-MM-JJ) et fichier d'agenda (.ics) pour les re-tests.
export const aujourdhui = () => new Date().toLocaleDateString("sv-SE");

const utc = d => { const [a, m, j] = d.split("-").map(Number); return Date.UTC(a, m - 1, j); };
export const plusJours = (d, n) => new Date(utc(d) + n * 86400000).toISOString().slice(0, 10);
// Semaine en cours, de 1 à 4 (le jour 7 appartient encore à la semaine 1).
export const semaineEnCours = (debut, jour = aujourdhui()) =>
  Math.min(4, Math.max(1, Math.ceil((utc(jour) - utc(debut)) / (7 * 86400000))));
export const dateLisible = d => new Date(utc(d)).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });

export function fichierAgenda(debut, lien) {
  const jour = d => d.replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const evenement = (n, titre) => [
    "BEGIN:VEVENT",
    `UID:brana-sana-j${n}-${jour(debut)}@pilote`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${jour(plusJours(debut, n))}`,
    `DTEND;VALUE=DATE:${jour(plusJours(debut, n + 1))}`,
    `SUMMARY:${titre}`,
    `DESCRIPTION:Ouvrez votre plan sur le même appareil : ${lien}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${titre}`, "TRIGGER:PT9H", "END:VALARM",
    "END:VEVENT",
  ];
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Brana Sana//Pilote//FR",
    ...evenement(7, "Braña Sana : re-test du jour 7"),
    ...evenement(28, "Braña Sana : re-test du jour 28 et bilan"),
    "END:VCALENDAR", ""].join("\r\n");
}
