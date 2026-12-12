import { useState, useEffect } from "react";
import {
  DALTON, FREQ, WHO5_ITEMS, WHO5_SCALE, HD_TYPES, MENTION_SYMBOLIQUE, CONTEXTE_CHEMIN,
  ACTIVITES, INTERET, BILAN,
} from "./data.js";
import {
  calcLifeNumber, contexteChemin, classement, niveau, NIVEAU_LABEL, isComplete, prioritesParDefaut,
  who5Pourcentage, who5Bas, planQuatreSemaines, construireFichier, verifierFichier, comparer,
} from "./logic.js";
import { genererPdf } from "./pdf.js";
import { Fait, Carnet } from "./Carnet.jsx";
import { aujourdhui, plusJours, semaineEnCours, dateLisible, fichierAgenda } from "./agenda.js";
import { lireEtat, garderEtat, lireCarnet, garderCarnet, toutEffacer } from "./stockage.js";

// ─── PALETTE (charte douceur / harmonie) ───────────────────────────────────
const TXT = "#2D2A26";
const TXT2 = "#6B6560";
const MUTED = "#9C948C";
const SURF1 = "#F7F5F2";
const SURF2 = "#FFFFFF";
const BORDER = "#E5E0D8";
const BLEU = "#1F4E79";
const NIV = {
  priorite: { c: "#8A5A00", bg: "#FFF1D6" },
  attention: { c: "#5B6B3A", bg: "#EEF3E2" },
  solide: { c: "#375623", bg: "#E2EFDA" },
};
const SYMB = { c: "#4A148C", bg: "#EDE7F6" };

// ─── UI de base ────────────────────────────────────────────────────────────

function Btn({ children, onClick, disabled, variante = "plein", style }) {
  const plein = variante === "plein";
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: "13px 16px", borderRadius: 10, fontSize: 15, fontWeight: 500, width: "100%",
      cursor: disabled ? "default" : "pointer",
      background: disabled ? BORDER : plein ? BLEU : SURF1,
      color: disabled ? MUTED : plein ? "#fff" : TXT2,
      border: plein || disabled ? "none" : `0.5px solid ${BORDER}`, ...style,
    }}>{children}</button>
  );
}

function ProgressBar({ step, total }) {
  return (
    <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < step ? BLEU : BORDER, transition: "background 0.3s" }} />
      ))}
    </div>
  );
}

function Titre({ emoji, titre, sous }) {
  return (
    <div style={{ marginBottom: 20 }}>
      {emoji && <div style={{ fontSize: 32, marginBottom: 8 }}>{emoji}</div>}
      <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 500, color: TXT }}>{titre}</h2>
      {sous && <p style={{ margin: 0, fontSize: 14, color: TXT2, lineHeight: 1.5 }}>{sous}</p>}
    </div>
  );
}

function Carte({ c, bg, titre, children }) {
  return (
    <div style={{ background: bg, border: `1px solid ${c}40`, borderRadius: 10, padding: "12px 16px", marginBottom: 10 }}>
      {titre && <div style={{ fontSize: 12, color: c, fontWeight: 500, marginBottom: 4 }}>{titre}</div>}
      <div style={{ fontSize: 14, color: TXT, lineHeight: 1.5 }}>{children}</div>
    </div>
  );
}

function Mention({ children }) {
  return <p style={{ margin: "16px 0", fontSize: 12, color: MUTED, lineHeight: 1.5 }}>{children}</p>;
}

// Une question avec ses choix en boutons.
function Likert({ texte, options, valeur, onChange }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <p style={{ margin: "0 0 10px", fontSize: 15, lineHeight: 1.5, color: TXT }}>{texte}</p>
      <div role="radiogroup" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {options.map((o, i) => {
          const sel = valeur === i;
          return (
            <button key={o} role="radio" aria-checked={sel} onClick={() => onChange(i)} style={{
              flex: "1 1 40%", padding: "10px 12px", borderRadius: 10, cursor: "pointer", fontSize: 14, textAlign: "left",
              background: sel ? "#E8F0F7" : SURF2, border: sel ? `2px solid ${BLEU}` : `0.5px solid ${BORDER}`,
              color: sel ? BLEU : TXT, fontWeight: sel ? 500 : 400,
            }}>{o}</button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Écrans ────────────────────────────────────────────────────────────────

function Intro({ prenom, setPrenom, consent, setConsent, onStart, onRetest }) {
  const [erreur, setErreur] = useState("");
  const [moment, setMoment] = useState("J7");

  function lireFichier(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const lecteur = new FileReader();
    lecteur.onload = () => {
      try {
        const data = JSON.parse(lecteur.result);
        const err = verifierFichier(data);
        if (err) setErreur(err);
        else { setErreur(""); onRetest(data, moment); }
      } catch { setErreur("Impossible de lire ce fichier."); }
    };
    lecteur.readAsText(f);
  }

  const pret = prenom.trim().length > 0 && consent;
  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
        <h1 style={{ margin: "0 0 12px", fontSize: 24, fontWeight: 500, color: BLEU }}>Braña Sana</h1>
        <p style={{ margin: "0 0 8px", fontSize: 15, color: TXT2, lineHeight: 1.6 }}>
          Programme pilote de repos, sur 4 semaines : un petit questionnaire, un plan à faire chez soi, puis un re-test pour voir ce qui a changé.
        </p>
        <p style={{ margin: 0, fontSize: 13, color: MUTED }}>Environ 8 minutes · réponses gardées sur votre appareil</p>
        <details style={{ marginTop: 12, fontSize: 14, color: TXT2, lineHeight: 1.6 }}>
          <summary style={{ cursor: "pointer", color: BLEU }}>Pourquoi cette application ?</summary>
          <p style={{ margin: "8px 0 0" }}>J'ai créé Braña Sana parce que j'aurais eu besoin d'apprendre à me reposer plus tôt.</p>
        </details>
      </div>

      <label style={{ display: "block", fontSize: 14, color: TXT2, marginBottom: 8 }}>Prénom</label>
      <input value={prenom} onChange={e => setPrenom(e.target.value)} placeholder="Votre prénom"
        style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `0.5px solid ${BORDER}`, fontSize: 15, background: SURF2, color: TXT, boxSizing: "border-box", marginBottom: 16 }} />

      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: TXT2, lineHeight: 1.5, marginBottom: 20 }}>
        <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} style={{ marginTop: 3 }} />
        <span>
          Je comprends que Braña Sana est un projet pilote de bien-être, qui ne remplace ni un avis médical ni un soin.
          Mes réponses restent sur mon appareil ; je choisis moi-même si j'envoie mon fichier.
        </span>
      </label>

      <Btn onClick={onStart} disabled={!pret}>Commencer →</Btn>

      <div style={{ marginTop: 28, paddingTop: 20, borderTop: `0.5px solid ${BORDER}` }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: TXT, marginBottom: 8 }}>J'ai déjà fait le test (re-test)</div>
        <select value={moment} onChange={e => setMoment(e.target.value)}
          style={{ width: "100%", padding: 10, borderRadius: 10, border: `0.5px solid ${BORDER}`, fontSize: 14, marginBottom: 10, background: SURF2 }}>
          <option value="J7">Re-test à J7 (fin de la semaine 1)</option>
          <option value="J28">Re-test final à J28</option>
        </select>
        <input type="file" accept="application/json,.json" onChange={lireFichier} style={{ fontSize: 13 }} aria-label="Charger mon fichier de départ" />
        <p style={{ margin: "6px 0 0", fontSize: 12, color: MUTED }}>Chargez le fichier téléchargé lors de votre premier passage.</p>
        {erreur && <p role="alert" style={{ margin: "8px 0 0", fontSize: 13, color: "#8A5A00" }}>{erreur}</p>}
      </div>
    </div>
  );
}

function Dalton({ answers, setAnswers, onNext, onBack }) {
  const [cur, setCur] = useState(0);
  const q = DALTON[cur];
  const rep = answers[q.id] ?? [undefined, undefined];
  const complet = rep[0] !== undefined && rep[1] !== undefined;
  const dernier = cur === DALTON.length - 1;

  function choisir(i, v) {
    const n = [...rep]; n[i] = v;
    setAnswers({ ...answers, [q.id]: n });
  }
  return (
    <div>
      <Titre emoji={q.emoji} titre={`Repos ${q.label.toLowerCase()}`} sous={`Forme ${cur + 1} sur ${DALTON.length} · ces deux dernières semaines`} />
      {q.items.map((t, i) => (
        <Likert key={i} texte={t} options={FREQ} valeur={rep[i]} onChange={v => choisir(i, v)} />
      ))}
      <div style={{ display: "flex", gap: 10 }}>
        <Btn variante="doux" onClick={() => (cur > 0 ? setCur(cur - 1) : onBack())} style={{ flex: 1 }}>←</Btn>
        <Btn disabled={!complet} onClick={() => (dernier ? onNext() : setCur(cur + 1))} style={{ flex: 3 }}>
          {dernier ? "Continuer →" : "Suivant →"}
        </Btn>
      </div>
    </div>
  );
}

function Who5({ who5, setWho5, onNext, onBack }) {
  const complet = who5Pourcentage(who5) !== null;
  return (
    <div>
      <Titre emoji="🌤️" titre="Votre bien-être ces deux dernières semaines" sous="Cinq affirmations (indice OMS-5). Cela sert surtout à comparer avant et après." />
      {WHO5_ITEMS.map((t, i) => (
        <Likert key={i} texte={t} options={WHO5_SCALE} valeur={who5[i]}
          onChange={v => setWho5(who5.map((x, j) => (j === i ? v : x)))} />
      ))}
      <div style={{ display: "flex", gap: 10 }}>
        <Btn variante="doux" onClick={onBack} style={{ flex: 1 }}>←</Btn>
        <Btn disabled={!complet} onClick={onNext} style={{ flex: 3 }}>Continuer →</Btn>
      </div>
    </div>
  );
}

function Symbolique({ symb, setSymb, onNext, onBack }) {
  const { actif, birthdate, hdType } = symb;
  const set = patch => setSymb({ ...symb, ...patch });
  return (
    <div>
      <Titre emoji="🔮" titre="Un regard symbolique ? (facultatif)" sous="Vous pouvez ajouter à votre plan une piste issue de la numérologie ou du Human Design." />
      <Carte c={SYMB.c} bg={SYMB.bg} titre="À savoir">{MENTION_SYMBOLIQUE}</Carte>
      <div style={{ display: "flex", gap: 10, margin: "16px 0" }}>
        <Btn variante={actif ? "doux" : "plein"} onClick={() => set({ actif: false })} style={{ flex: 1 }}>Non merci</Btn>
        <Btn variante={actif ? "plein" : "doux"} onClick={() => set({ actif: true })} style={{ flex: 1 }}>Oui, ajouter</Btn>
      </div>
      {actif && (
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", fontSize: 14, color: TXT2, marginBottom: 6 }}>Date de naissance <span style={{ color: MUTED }}>(pour le chemin de vie ; non conservée)</span></label>
          <input type="date" value={birthdate} onChange={e => set({ birthdate: e.target.value })}
            style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: `0.5px solid ${BORDER}`, fontSize: 15, background: SURF2, boxSizing: "border-box", marginBottom: 14 }} />
          {calcLifeNumber(birthdate) && (
            <Carte c={SYMB.c} bg={SYMB.bg} titre={`Votre chemin de vie : ${calcLifeNumber(birthdate)}`}>
              <div style={{ marginBottom: 4 }}>{contexteChemin(calcLifeNumber(birthdate))}</div>
              <div style={{ fontSize: 12, color: TXT2 }}>{CONTEXTE_CHEMIN}</div>
            </Carte>
          )}
          <label style={{ display: "block", fontSize: 14, color: TXT2, marginBottom: 6 }}>Type Human Design <span style={{ color: MUTED }}>(si vous le connaissez)</span></label>
          <select value={hdType} onChange={e => set({ hdType: e.target.value })}
            style={{ width: "100%", padding: 12, borderRadius: 10, border: `0.5px solid ${BORDER}`, fontSize: 15, background: SURF2 }}>
            <option value="">Je ne le connais pas</option>
            {HD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
      )}
      <div style={{ display: "flex", gap: 10 }}>
        <Btn variante="doux" onClick={onBack} style={{ flex: 1 }}>←</Btn>
        <Btn onClick={onNext} style={{ flex: 3 }}>Voir mon plan →</Btn>
      </div>
    </div>
  );
}

function MessageBienEtre({ pct }) {
  if (!who5Bas(pct)) return null;
  return (
    <Carte c="#8A5A00" bg="#FFF1D6" titre="Un mot pour vous">
      Votre score de bien-être est plutôt bas ces deux dernières semaines. Ce n'est pas un diagnostic, mais en parler à votre médecin
      ou à une personne de confiance peut aider. En Belgique francophone, Télé-Accueil est joignable au 107, jour et nuit.
    </Carte>
  );
}

function Info({ texte }) {
  return (
    <details style={{ margin: "4px 0 4px 10px", fontSize: 13, color: TXT2, lineHeight: 1.5 }}>
      <summary style={{ cursor: "pointer", color: BLEU }}>C'est quoi ?</summary>
      <p style={{ margin: "6px 0" }}>{texte}</p>
    </details>
  );
}

function Guide({ etapes }) {
  return (
    <details style={{ margin: "4px 0 4px 10px", fontSize: 13, color: TXT2, lineHeight: 1.5 }}>
      <summary style={{ cursor: "pointer", color: BLEU }}>Comment faire</summary>
      <ol style={{ margin: "6px 0", paddingLeft: 20 }}>{etapes.map(e => <li key={e}>{e}</li>)}</ol>
    </details>
  );
}

function telecharger(nomFichier, contenu, type = "application/json") {
  const texte = typeof contenu === "string" ? contenu : JSON.stringify(contenu, null, 2);
  const blob = new Blob([texte], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = nomFichier; a.click();
  URL.revokeObjectURL(url);
}

function Resultats({ prenom, answers, who5, symbolique, baseline, moment, sauve, onRetest, onEffacer }) {
  const retest = Boolean(baseline);
  const classe = classement(answers);
  const pct = who5Pourcentage(who5);
  const [priorites, setPriorites] = useState(() => sauve?.priorites ?? (retest ? baseline.priorites : prioritesParDefaut(answers)));
  const [pdfEtat, setPdfEtat] = useState("idle");
  const [interet, setInteret] = useState(() => sauve?.interet ?? baseline?.interet ?? { numerologie: null, humanDesign: null });
  const [carnet, setCarnet] = useState(lireCarnet);
  const [bilan, setBilan] = useState(() => sauve?.bilan ?? {});
  // Jour 0 : celui du premier passage.
  const [debut] = useState(() => sauve?.debut ?? baseline?.date ?? aujourdhui());
  const semaine = semaineEnCours(debut);
  const symbActif = retest ? baseline.symbolique : symbolique;

  // Choisir une forme non retenue remplace la plus ancienne des deux priorités.
  function basculer(id) {
    if (!priorites.includes(id)) setPriorites([priorites[1], id]);
  }
  const prioritesValides = priorites;
  const { semaines, piste } = planQuatreSemaines(prioritesValides, symbActif);
  const fichier = construireFichier({ moment, prenom, answers, who5, priorites: prioritesValides, symbolique: symbActif, interet, carnet, bilan });
  const diff = retest ? comparer(baseline, fichier) : null;

  // Le plan est gardé sur l'appareil pour le retrouver à la prochaine visite.
  const [garde, setGarde] = useState(true);
  useEffect(() => {
    setGarde(garderEtat({ prenom, answers, who5, priorites, symbolique: symbActif, baseline, moment, interet, bilan, debut }));
  }, [priorites, interet, bilan]);

  function majCarnet(c) { setCarnet(c); setGarde(garderCarnet(c)); }
  const ajouter = (exercice, ressenti, mot) =>
    majCarnet([...carnet, { id: Date.now(), date: new Date().toISOString(), exercice, ressenti, mot }]);

  // Point de départ d'un re-test : le premier passage, sans le carnet.
  const depart = baseline ?? { ...fichier, date: debut, carnet: [], bilan: {} };

  function pdf() {
    if (!window.jspdf) { setPdfEtat("error"); return; }
    genererPdf(window.jspdf.jsPDF, { prenom, answers, who5, priorites: prioritesValides, symbolique: symbActif, moment, bilan });
    setPdfEtat("done");
  }
  const nomP = prenom ? `-${prenom.toLowerCase().replace(/\s+/g, "-")}` : "";

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>{retest ? "📈" : "✅"}</div>
        <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 500, color: BLEU }}>
          {retest ? `Re-test ${moment}${prenom ? ` de ${prenom}` : ""}` : prenom ? `Le plan de repos de ${prenom}` : "Votre plan de repos"}
        </h2>
      </div>

      <MessageBienEtre pct={pct} />

      {retest && diff && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: BLEU, marginBottom: 10 }}>Ce qui a changé depuis le premier passage</div>
          <Carte c={BLEU} bg={SURF1} titre="Bien-être ressenti (OMS-5)">
            {diff.who5.avant} → {diff.who5.maintenant} sur 100 ({diff.who5.ecart > 0 ? "+" : ""}{diff.who5.ecart})
          </Carte>
          <div style={{ background: SURF1, borderRadius: 12, padding: "12px 16px" }}>
            {diff.formes.map(f => (
              <div key={f.id} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: 14, color: TXT }}>
                <span>{f.emoji} {f.label}</span>
                <span>{f.avant} → {f.maintenant} {f.ecart < 0 ? "(besoin en baisse)" : f.ecart > 0 ? "(besoin en hausse)" : "(stable)"}</span>
              </div>
            ))}
          </div>
          <Mention>Scores de 0 à 6 : plus c'est bas, moins le besoin de cette forme de repos est ressenti. Sur quelques personnes et quelques semaines, ces écarts sont des repères, pas une preuve.</Mention>
        </div>
      )}

      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: BLEU, marginBottom: 10 }}>Vos sept formes de repos</div>
        {classe.map(x => {
          const n = niveau(x.score);
          return <Carte key={x.id} c={NIV[n].c} bg={NIV[n].bg} titre={NIVEAU_LABEL[n]}>{x.emoji} {x.label}</Carte>;
        })}
        <Mention>Les sept formes de repos viennent d'un modèle populaire (Dalton-Smith) qui n'est pas validé scientifiquement : c'est un outil de réflexion, pas un diagnostic.</Mention>
      </div>

      {!retest && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: BLEU, marginBottom: 8 }}>Vos deux priorités</div>
          <p style={{ margin: "0 0 10px", fontSize: 13, color: TXT2 }}>Proposées d'après vos réponses ; vous pouvez les changer.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {classe.map(x => {
              const sel = prioritesValides.includes(x.id);
              return (
                <button key={x.id} onClick={() => basculer(x.id)} aria-pressed={sel} style={{
                  padding: "8px 12px", borderRadius: 20, fontSize: 14, cursor: "pointer",
                  background: sel ? BLEU : SURF2, color: sel ? "#fff" : TXT, border: sel ? "none" : `0.5px solid ${BORDER}`,
                }}>{x.emoji} {x.label}</button>
              );
            })}
          </div>
        </div>
      )}

      <Carnet carnet={carnet} onRetirer={id => majCarnet(carnet.filter(e => e.id !== id))} />

      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: BLEU, marginBottom: 10 }}>Votre plan de 4 semaines, à la maison</div>
        {semaines.map((s, n) => (
          <details key={s.titre} open={n + 1 === semaine} style={{ border: n + 1 === semaine ? `2px solid ${BLEU}` : "2px solid transparent", background: SURF1, borderRadius: 12, padding: "14px 18px", marginBottom: 10 }}>
            <summary style={{ cursor: "pointer", fontSize: 14, fontWeight: 500, color: BLEU, marginBottom: 4 }}>
              {s.titre}{n + 1 === semaine ? " · cette semaine" : ""}
            </summary>
            <p style={{ margin: "0 0 8px", fontSize: 13, color: TXT2, lineHeight: 1.5 }}>{s.consigne}</p>
            {s.actions.map((a, i) => (
              <div key={i} style={{ fontSize: 14, color: TXT, lineHeight: 1.5, padding: "3px 0" }}>
                • {a.t}{a.d ? ` · ${a.d} min` : ""}{a.note ? <span style={{ color: TXT2 }}> — {a.note}</span> : null}
                {a.info && <Info texte={a.info} />}
                {a.guide && <Guide etapes={a.guide} />}
                <Fait exercice={a.t} onAjout={ajouter} />
              </div>
            ))}
          </details>
        ))}
        <Mention>Pang : la marche, la sieste et le deep play sont des formes de repos volontaire, qu'on choisit. Nous les tenons pour des pistes, pas pour des prescriptions.</Mention>
      </div>

      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: BLEU, marginBottom: 8 }}>Toutes les pratiques</div>
        <p style={{ margin: "0 0 10px", fontSize: 13, color: TXT2 }}>Vous pouvez remplacer une pratique du plan par une autre.</p>
        {classe.map(x => (
          <details key={x.id} open={prioritesValides.includes(x.id)} style={{ background: SURF1, borderRadius: 10, padding: "10px 16px", marginBottom: 8 }}>
            <summary style={{ cursor: "pointer", fontSize: 14, color: TXT }}>{x.emoji} {x.label}</summary>
            {ACTIVITES[x.id].map(a => (
              <div key={a.t} style={{ fontSize: 14, color: TXT, lineHeight: 1.5, padding: "3px 0" }}>
                • {a.t}{a.d ? ` · ${a.d} min` : ""}
                {a.info && <Info texte={a.info} />}
                {a.guide && <Guide etapes={a.guide} />}
                <Fait exercice={a.t} onAjout={ajouter} />
              </div>
            ))}
          </details>
        ))}
      </div>

      {piste && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: SYMB.c, marginBottom: 10 }}>Option symbolique (à votre demande)</div>
          <Carte c={SYMB.c} bg={SYMB.bg} titre="Mention">{MENTION_SYMBOLIQUE}</Carte>
          {piste.map(l => (
            <Carte key={l.source} c={SYMB.c} bg={SYMB.bg} titre={l.source}>
              {l.contexte && <div style={{ marginBottom: 4 }}>{l.contexte}</div>}
              <div><strong style={{ fontWeight: 500 }}>Piste de repos :</strong> {l.pratique}</div>
            </Carte>
          ))}
          {symbActif?.lifeNumber && <Mention>{CONTEXTE_CHEMIN}</Mention>}
        </div>
      )}

      <Carte c={BLEU} bg={SURF1} titre="Rendez-vous">
        Re-test le {dateLisible(plusJours(debut, 7))} (jour 7) et le {dateLisible(plusJours(debut, 28))} (jour 28). Votre plan et votre carnet restent sur cet appareil ; téléchargez aussi votre fichier pour ne pas les perdre.
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <Btn variante="doux" onClick={() => onRetest(depart, "J7")}>Re-test J7</Btn>
          <Btn variante="doux" onClick={() => onRetest(depart, "J28")}>Re-test J28</Btn>
        </div>
        <Btn variante="doux" style={{ marginTop: 8 }}
          onClick={() => telecharger("brana-sana-rendez-vous.ics", fichierAgenda(debut, window.location.origin + window.location.pathname), "text/calendar")}>
          📅 Ajouter les re-tests à mon agenda
        </Btn>
      </Carte>

      {moment === "J28" && (
        <div style={{ margin: "20px 0" }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: BLEU, marginBottom: 8 }}>Votre bilan des 4 semaines</div>
          {BILAN.map(b => (
            <label key={b.id} style={{ display: "block", fontSize: 14, color: TXT, marginBottom: 10 }}>
              {b.q}
              <textarea rows={3} value={bilan[b.id] ?? ""} onChange={e => setBilan({ ...bilan, [b.id]: e.target.value })}
                style={{ display: "block", width: "100%", boxSizing: "border-box", marginTop: 4, padding: 10, borderRadius: 10, border: `0.5px solid ${BORDER}`, fontSize: 14, fontFamily: "inherit" }} />
            </label>
          ))}
          <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Écrivez avant de télécharger votre fichier : votre bilan y est ajouté, et je ne le vois que si vous me l'envoyez.</p>
        </div>
      )}

      <div style={{ margin: "20px 0" }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: SYMB.c, marginBottom: 8 }}>Une question pour finir (facultative)</div>
        <Likert texte="La numérologie vous intéresse-t-elle ?" options={INTERET} valeur={interet.numerologie}
          onChange={v => setInteret({ ...interet, numerologie: v })} />
        <Likert texte="Le Human Design vous intéresse-t-il ?" options={INTERET} valeur={interet.humanDesign}
          onChange={v => setInteret({ ...interet, humanDesign: v })} />
        <p style={{ margin: 0, fontSize: 12, color: MUTED }}>Vos réponses vont dans votre fichier : je ne les vois que si vous me l'envoyez.</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
        <Btn onClick={() => telecharger(`brana-sana-${moment}${nomP}.json`, fichier)}>💾 Télécharger mon fichier ({moment})</Btn>
        <Btn variante="doux" onClick={pdf}>{pdfEtat === "done" ? "✅ PDF téléchargé" : "📄 Télécharger le PDF"}</Btn>
      </div>
      {pdfEtat === "error" && <p role="alert" style={{ textAlign: "center", fontSize: 13, color: "#8A5A00" }}>Le moteur PDF ne s'est pas chargé, réessayez dans un instant.</p>}

      {!garde && <p role="alert" style={{ fontSize: 13, color: "#8A5A00" }}>Cet appareil ne permet pas de garder vos données : téléchargez votre fichier avant de fermer la page.</p>}
      <Btn variante="doux" onClick={onEffacer} style={{ marginTop: 8 }}>Tout effacer et recommencer</Btn>
      <Mention>Braña Sana est un projet pilote de bien-être. Il ne remplace ni un avis médical ni un soin.</Mention>
    </div>
  );
}

// ─── Application ───────────────────────────────────────────────────────────

const VIDE_SYMB = { actif: false, birthdate: "", hdType: "" };

export default function BranaSanaApp() {
  const [sauve, setSauve] = useState(lireEtat);
  const [etape, setEtape] = useState(sauve ? "resultats" : "intro"); // intro | dalton | who5 | symbolique | resultats
  const [prenom, setPrenom] = useState(sauve?.prenom ?? "");
  const [consent, setConsent] = useState(false);
  const [answers, setAnswers] = useState(sauve?.answers ?? {});
  const [who5, setWho5] = useState(sauve?.who5 ?? [null, null, null, null, null]);
  const [symb, setSymb] = useState(VIDE_SYMB);
  const [baseline, setBaseline] = useState(sauve?.baseline ?? null);
  const [moment, setMoment] = useState(sauve?.moment ?? "J0");

  useEffect(() => {
    if (window.jspdf) return;
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s.async = true;
    document.body.appendChild(s);
  }, []);

  const retest = Boolean(baseline);
  const etapes = retest ? ["dalton", "who5", "resultats"] : ["dalton", "who5", "symbolique", "resultats"];
  const idx = etapes.indexOf(etape);

  function suite() {
    setEtape(etapes[Math.min(idx + 1, etapes.length - 1)]);
  }
  function retour() {
    // Abandon d'un re-test : on revient au plan gardé.
    if (idx <= 0 && lireEtat()) { window.location.reload(); return; }
    if (idx <= 0) { setBaseline(null); setMoment("J0"); setEtape("intro"); }
    else setEtape(etapes[idx - 1]);
  }
  function demarrerRetest(data, m) {
    setSauve(null); setBaseline(data); setMoment(m);
    if (data.carnet?.length && !lireCarnet().length) garderCarnet(data.carnet); setPrenom(data.prenom ?? ""); setConsent(true);
    setAnswers({}); setWho5([null, null, null, null, null]); setEtape("dalton");
  }
  function effacer() {
    if (!window.confirm("Effacer votre plan et votre carnet de cet appareil ?")) return;
    toutEffacer(); setSauve(null);
    setEtape("intro"); setPrenom(""); setConsent(false); setAnswers({}); setWho5([null, null, null, null, null]);
    setSymb(VIDE_SYMB); setBaseline(null); setMoment("J0");
  }

  const symbolique = sauve ? sauve.symbolique : symb.actif
    ? { actif: true, lifeNumber: calcLifeNumber(symb.birthdate), hdType: symb.hdType || null }
    : { actif: false };

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 16px", fontFamily: "system-ui, -apple-system, sans-serif", minHeight: "100vh", background: "#FDFCFA" }}>
      <div style={{ textAlign: "center", marginBottom: 16, fontSize: 13, color: MUTED, fontStyle: "italic" }}>Braña Sana · programme pilote</div>
      {idx >= 0 && etape !== "resultats" && <ProgressBar step={idx + 1} total={etapes.length - 1} />}
      {etape === "intro" && <Intro prenom={prenom} setPrenom={setPrenom} consent={consent} setConsent={setConsent}
        onStart={() => setEtape("dalton")} onRetest={demarrerRetest} />}
      {etape === "dalton" && <Dalton answers={answers} setAnswers={setAnswers} onNext={suite} onBack={retour} />}
      {etape === "who5" && <Who5 who5={who5} setWho5={setWho5} onNext={suite} onBack={retour} />}
      {etape === "symbolique" && <Symbolique symb={symb} setSymb={setSymb} onNext={suite} onBack={retour} />}
      {etape === "resultats" && isComplete(answers) && (
        <Resultats prenom={prenom} answers={answers} who5={who5} symbolique={symbolique}
          baseline={baseline} moment={moment} sauve={sauve} onRetest={demarrerRetest} onEffacer={effacer} />
      )}
    </div>
  );
}
