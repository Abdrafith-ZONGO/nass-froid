# Devis & Factures - Application de l'artisan (Froid / Climatisation)

Application web 100% locale pour créer des devis et des factures, sans
abonnement, sans serveur, sans base de données externe. Toutes les données
restent sur l'appareil de l'artisan (navigateur), dans le `localStorage`.

## Démarrage rapide

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm install       # installe les dépendances (une seule fois)
npm run dev       # lance l'application en local pour la tester
```

Puis ouvrez l'adresse affichée dans le terminal (en général
`http://localhost:5173`) dans votre navigateur.

## Mettre l'application en service pour de vrai

Pour un usage quotidien (installable sur mobile et PC, fonctionne hors-ligne) :

```bash
npm run build     # génère le dossier dist/ (fichiers statiques prêts à l'emploi)
npm run preview   # pour vérifier localement le résultat du build
```

Le dossier `dist/` peut ensuite être :
- ouvert directement en local avec un petit serveur statique (ex.
  `npx serve dist`), puis ajouté à l'écran d'accueil du téléphone ou épinglé
  sur PC (icône "Installer l'application" dans la barre d'adresse) ;
- ou déposé sur un hébergement statique gratuit (GitHub Pages, Netlify,
  Vercel...) pour y accéder depuis un simple lien. Aucune donnée de l'artisan
  ne transite par cet hébergement : il ne sert que les fichiers de
  l'application, les devis/factures restent uniquement dans le navigateur de
  la personne qui les saisit.

## Modifier les informations de l'entreprise (V1 : en dur dans le code)

Toutes les coordonnées affichées sur les devis/factures et dans l'en-tête se
trouvent dans un seul fichier :

```
src/data/entreprise.js
```

Ouvrez ce fichier et modifiez les valeurs (nom, SIRET, adresse, téléphone,
email, devise). Remplacez aussi `public/logo-placeholder.svg` par le vrai
logo de l'entreprise (gardez le même nom de fichier, ou mettez à jour le
champ `logo` dans `entreprise.js`).

## Sauvegarde et changement d'appareil

- **Auto-sauvegarde** : chaque saisie est enregistrée automatiquement dans le
  navigateur, aucun bouton "Enregistrer" n'est nécessaire.
- **Export JSON** : dans l'onglet *Historique*, bouton "Exporter (JSON)" -
  télécharge un fichier contenant tout l'historique.
- **Import JSON** : bouton "Importer (JSON)" pour restaurer une sauvegarde
  (utile en cas de changement de téléphone/PC). Attention : l'import remplace
  toutes les données actuelles de l'appareil.

Important : les données étant stockées dans le navigateur, vider le cache /
les données de navigation, ou désinstaller l'application, effacera
l'historique si aucun export n'a été fait auparavant. Un export JSON
régulier (ex. une fois par semaine) est recommandé.

## Structure du projet

```
src/
├── data/entreprise.js        # infos entreprise (V1 : en dur)
├── hooks/
│   ├── useLocalStorage.js    # persistance générique dans le navigateur
│   └── useDocuments.js       # création, édition, duplication, suppression
├── utils/
│   ├── numbering.js          # numéros auto DEV-2026-001 / FAC-2026-001
│   ├── calculations.js       # sous-totaux et totaux
│   ├── numberToWords.js      # montant en toutes lettres (français)
│   ├── pdfGenerator.js       # export PDF (devis et facture)
│   └── exportImport.js       # sauvegarde / restauration JSON
├── components/
│   ├── layout/                # en-tête + navigation
│   ├── devis/                 # formulaire de devis (étapes + lignes)
│   ├── facture/                # formulaire de facture
│   ├── historique/            # liste, recherche, sauvegarde
│   └── ui/                     # boutons, champs, badges, dialogues
└── App.jsx                    # écran racine
```

## Stack technique

- **React 19 + Vite** - interface et outillage de build
- **Tailwind CSS v4** - mise en forme (palette bleu froid personnalisée)
- **jsPDF + jspdf-autotable** - génération des PDF, 100% côté navigateur
- **lucide-react** - icônes
- **localStorage** - stockage exclusivement local, aucun serveur
- **vite-plugin-pwa** - installation sur l'écran d'accueil, usage hors-ligne

Aucune dépendance obscure, aucun backend, aucun compte à créer.
