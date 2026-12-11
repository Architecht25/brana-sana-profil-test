# Braña Sana · Programme pilote de repos

Petite application web (React + Vite) au service d'un **programme pilote de 4 semaines**
proposé à des testeurs. Elle n'est qu'un outil du programme : le test se fait en réel,
avec de vraies personnes.

Parcours d'un testeur :

1. **Premier passage (J0)** : sept formes de repos (Dalton-Smith, deux affirmations
   chacune) et l'indice de bien-être OMS-5.
2. **Plan de 4 semaines à faire chez soi**, bâti sur deux priorités que le testeur peut
   changer, avec les formes de repos volontaire de Pang (marche, sieste, deep play).
3. **Fichier d'export** (JSON) téléchargé par le testeur, qui le garde chez lui.
4. **Re-tests à J7 et J28** : le testeur recharge son fichier, repasse le questionnaire et
   voit ce qui a changé.

**Option symbolique** : numérologie et Human Design sont proposés seulement si le testeur le
demande, avec la mention qu'ils ne reposent sur aucune preuve scientifique. Ils n'influencent
pas le plan de base.

## Respect des données

Les réponses restent dans le navigateur : l'application n'appelle aucune API et ne stocke
rien. Le seul appel externe est le chargement de jsPDF depuis cdnjs pour exporter le PDF.
La date de naissance (option symbolique) sert au calcul du chemin de vie (seul nombre numérologique pour l'instant, sans les noms) et n'est pas
conservée. Le fichier d'export est celui du testeur, qui choisit de l'envoyer ou non.

## Mise en garde

Projet pilote de bien-être : ce questionnaire est un outil de réflexion, pas un diagnostic
médical ni une évaluation psychologique. Si l'indice OMS-5 est bas, l'application invite à
en parler à son médecin.

**À vérifier avant tout usage public** : les conditions d'utilisation de l'indice OMS-5.

## Stack

- React 18, Vite 6, `@vitejs/plugin-react`
- Node.js ≥ 20

## Commandes

```bash
npm ci            # installer les dépendances (ou npm install)
npm run dev       # serveur de développement
npm run build     # build de production dans dist/
npm run preview   # prévisualiser le build
```

## Structure

```
index.html          point d'entrée HTML
src/main.jsx        montage React
src/App.jsx         écrans et interface
src/data.js         questions, activités à la maison, mentions
src/logic.js        scores, plan de 4 semaines, export et comparaison
src/pdf.js          PDF du plan
vite.config.js      base de l'URL de déploiement
```

## Déploiement

Le workflow [`deploy.yml`](.github/workflows/deploy.yml) build l'application et la publie sur
**GitHub Pages** à chaque push sur `main`. L'URL est définie par
`base: "/brana-sana-profil-test/"` dans `vite.config.js` ; si le dépôt est renommé, il faut
adapter cette valeur. Le dépôt est privé pour le moment.

Le workflow [`ci.yml`](.github/workflows/ci.yml) lance `npm ci` et `npm run build` sur
chaque push et pull request.
