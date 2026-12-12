import { useState } from "react";
import { RESSENTIS } from "./data.js";
import { bilanCarnet } from "./logic.js";

// Bouton sous un exercice : un mot facultatif, puis une touche sur le ressenti.
export function Fait({ exercice, onAjout }) {
  const [ouvert, setOuvert] = useState(false);
  const [mot, setMot] = useState("");
  const [note, setNote] = useState(false);
  const bouton = { padding: "6px 12px", borderRadius: 16, fontSize: 13, cursor: "pointer", border: "0.5px solid #E5E0D8", background: "#fff", color: "#1F4E79" };

  if (!ouvert) {
    return (
      <div style={{ margin: "4px 0 6px 10px" }}>
        <button style={bouton} onClick={() => { setOuvert(true); setNote(false); }}>{note ? "✓ Noté · le refaire" : "Je l'ai fait"}</button>
      </div>
    );
  }
  return (
    <div style={{ margin: "6px 0 10px 10px", padding: 10, borderRadius: 10, background: "#fff", border: "0.5px solid #E5E0D8" }}>
      <input value={mot} onChange={e => setMot(e.target.value)} maxLength={140} placeholder="Un mot, si vous voulez" aria-label="Un mot (facultatif)"
        style={{ width: "100%", boxSizing: "border-box", padding: 8, borderRadius: 8, border: "0.5px solid #E5E0D8", fontSize: 14, marginBottom: 8 }} />
      <div style={{ fontSize: 13, marginBottom: 6 }}>Comment vous sentez-vous, par rapport à avant ?</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {RESSENTIS.map(r => (
          <button key={r.id} style={bouton} onClick={() => { onAjout(exercice, r.id, mot.trim()); setMot(""); setOuvert(false); setNote(true); }}>{r.label}</button>
        ))}
        <button style={{ ...bouton, color: "#9C948C" }} onClick={() => setOuvert(false)}>Annuler</button>
      </div>
    </div>
  );
}

export function Carnet({ carnet, onRetirer }) {
  const bilan = bilanCarnet(carnet);
  const label = id => RESSENTIS.find(r => r.id === id)?.label ?? id;
  return (
    <div style={{ background: "#EEF3E2", borderRadius: 12, padding: "14px 18px", marginBottom: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 500, color: "#375623", marginBottom: 6 }}>Mon carnet : ce qui vous fait du bien</div>
      {carnet.length === 0 && <p style={{ margin: 0, fontSize: 13 }}>Après un exercice, touchez « Je l'ai fait ». Vos essais apparaîtront ici.</p>}
      {bilan.map(b => (
        <div key={b.exercice} style={{ fontSize: 14, lineHeight: 1.5, padding: "3px 0" }}>
          • {b.exercice} <span style={{ color: "#6B6560" }}>: mieux {b.mieux} fois sur {b.total}</span>
        </div>
      ))}
      {carnet.length > 0 && (
        <details style={{ marginTop: 8, fontSize: 13, color: "#6B6560" }}>
          <summary style={{ cursor: "pointer" }}>Voir tous mes essais ({carnet.length})</summary>
          {[...carnet].reverse().map(e => (
            <div key={e.id} style={{ padding: "5px 0", lineHeight: 1.5 }}>
              {new Date(e.date).toLocaleDateString("fr-BE")} · {e.exercice} · {label(e.ressenti)}{e.mot ? ` · « ${e.mot} »` : ""}{" "}
              <button onClick={() => onRetirer(e.id)} style={{ border: "none", background: "none", color: "#8A5A00", cursor: "pointer", fontSize: 13 }}>retirer</button>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
