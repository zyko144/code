# CodeRoute — apprendre le Code de la route gratuitement

Plateforme web gratuite pour préparer l'examen théorique général (ETG) : 960 questions (dont plus de 110 situations « Dans cette situation… ») réparties sur les 10 thèmes officiels, 30 examens blancs numérotés (40 questions, 30 min, 35/40), 70 séries de 40, 60 séries par thème, révision espacée, erreurs, favoris, panneaux, statistiques, comptes et synchronisation.

> Les questions sont **originales et non officielles**. Elles ont été rédigées d'après la réglementation en vigueur au 06/12/2026 et sont au statut « à vérifier » : une relecture par un enseignant de la conduite est recommandée avant un usage à grande échelle.

## Structure

```
public/                 site statique servi par Vercel (aucune étape de build)
  index.html styles.css app.js
  signs.js              visuels SVG originaux (panneaux, feux, voyants, scènes)
  sign-info.js          noms et familles des panneaux
  config.js             nom de l'appli + URL et clé publishable Supabase
  questions.json        banque générée (ne pas modifier à la main)
  images/questions/     photos des questions (Q0001.webp…)
  images/manifest.json  liste des questions qui ont une photo
  images/scenes/        illustrations originales WebP partagées par situation
  images/illustrations.json  associations et descriptions des visuels complémentaires
  sw.js manifest.webmanifest   PWA (installable, hors connexion)
data/c01.txt … c10.txt  source des questions (1 fichier par thème)
scripts/build.py        contrôle qualité + génère questions.json, supabase/seed.sql, images-a-generer.csv
supabase/migrations/    schéma SQL + règles RLS
supabase/seed.sql       import de la banque dans Supabase
images-a-generer.csv    liste des photos à créer (avec un prompt par question)
```

## Modifier ou ajouter des questions

Format de `data/cXX.txt` :

```
Q Sous-thème|difficulté 1-3|Énoncé
+ bonne réponse
- mauvaise réponse
E Explication
I clé_du_visuel   (facultatif, voir public/signs.js)
T Astuce          (facultatif)
```

Puis : `python3 scripts/build.py` (refuse les doublons, questions sans bonne réponse, images inconnues, thème < 80 questions).

## Ajouter les photos (ChatGPT ou autre)

Toutes les questions disposent désormais d'un visuel : les panneaux et schémas existants, complétés par des scènes réalistes et des dessins colorés. Les questions proches partagent une illustration adaptée à leur sujet. Les sources, prompts et commandes de vérification sont documentés dans `public/images/README.md`.

1. Ouvrir `images-a-generer.csv` : chaque ligne donne l'id, la question et un prompt prêt à coller.
2. Générer l'image, l'exporter en **WebP 1280×720**, la nommer `Q0123.webp` et la placer dans `public/images/questions/`.
3. Ajouter l'id dans `public/images/manifest.json`, par exemple `["Q0123", "Q0456"]`.
4. Vérifier que l'image ne montre pas la réponse en toutes lettres et que les panneaux sont corrects. Si une image est fausse, retirer son id du manifest : le visuel SVG reprend sa place.

## Supabase

1. Supabase > SQL Editor : exécuter `supabase/migrations/0001_init.sql`, puis (facultatif) `supabase/seed.sql`.
2. Authentication > URL Configuration : mettre l'URL Vercel dans *Site URL* et *Redirect URLs*.
3. `public/config.js` contient l'URL du projet et la clé **publishable** (prévue pour le navigateur). Ne jamais y mettre la clé secrète.

La progression est stockée dans `user_progress` (une ligne par compte, protégée par RLS). Le mode invité fonctionne sans compte (stockage local). À la connexion, la progression locale peut être fusionnée avec celle du compte (jamais écrasée sans confirmation).

## Vercel

Importer le dépôt sur vercel.com (Add New > Project). `vercel.json` sert directement le dossier `public/` : aucun réglage à faire, aucune variable d'environnement.

## Licence des visuels

Les panneaux et schémas sont dessinés en SVG pour ce projet. Les 85 scènes WebP complémentaires sont des créations originales générées avec ImageGen (photos synthétiques et dessins colorés) ; les questions proches partagent une scène. Les prompts et les associations sont conservés dans `scripts/illustrations.json` et `scripts/illustration-overrides.json`. Ne pas importer d'images issues d'autres plateformes de Code.
