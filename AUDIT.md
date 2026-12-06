# Audit — brana-sana-profil-test

* Stack (node) : package.json : brana-sana-profil-test v0.0.1
  Node requis (engines.node) : >=20
  Dépendances notables : react ^18.3.1, react-dom ^18.3.1, vite ^6.4.3, @vitejs/plugin-react ^4.3.4
* Workflows CI : ci.yml, deploy.yml
* Dernier commit : 2026-10-03T20:56:26+02:00 — "docs: mise à jour du README"

## Findings

* [INFO] (mis à jour) Node >=20 requis ; dépendances notables présentes (React + Vite), contrairement au relevé précédent qui n'en détectait aucune.
* [INFO] (inchangé) CI (ci.yml) et deploy.yml présents.
* [INFO] (résolu) Les 2 vulnérabilités npm audit sur esbuild/vite (dev-server) signalées précédemment ont été corrigées (commit "Corrige les 2 vulnérabilités npm audit (esbuild/vite dev-server)").
