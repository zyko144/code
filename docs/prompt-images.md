# Générer les images de CodeRoute avec ChatGPT

Deux listes prêtes à l'emploi, régénérées à chaque `python3 scripts/build.py` :

- `images-a-generer.csv` : photos des **questions** (fichier `Qxxxx.webp`, dossier `public/images/questions/`). Commence par les lignes de priorité « très haute » : ce sont les situations « Dans cette situation… ».
- `images-lecons-a-generer.csv` : une image par **leçon** (fichier `c05-priorite-a-droite.webp`, dossier `public/images/lessons/`).

## 1. Message à envoyer une fois au début de la conversation ChatGPT

> Tu vas générer une série d'images pour une application gratuite d'apprentissage du Code de la route français. Règles pour TOUTES les images :
> - Format paysage 16:9, 1280 × 720 pixels.
> - Style photo réaliste, lumineux, net, en plein jour sauf si la scène précise la nuit ou la météo.
> - France uniquement : conduite à droite, plaques d'immatriculation françaises (bande bleue à gauche, caractères illisibles), panneaux et marquages au sol conformes au modèle français (lignes blanches, panneaux triangulaires à bord rouge, ronds bleus…).
> - Aucun texte lisible dans l'image, aucune marque, aucun logo, aucune personne reconnaissable (visages flous ou de dos).
> - La scène doit montrer la situation sans donner la réponse par écrit.
> - Pas de flèches, d'annotations ni de cadre : une scène naturelle.
> Je t'envoie ensuite les scènes une par une. Réponds seulement avec l'image.

## 2. Pour chaque image

Copie la colonne **prompt** de la ligne voulue, envoie-la, puis enregistre l'image sous le nom de la colonne **fichier** (ou `Qxxxx.webp` pour les questions), au format WebP.

Astuce : pour convertir en WebP, n'importe quel convertisseur en ligne fonctionne, ou demande-moi de le faire.

## 3. Avant de publier

Dépose les images dans le bon dossier puis demande-moi de les vérifier. Je contrôle chaque image (conduite à droite, panneaux français, cohérence avec la question, pas de texte qui donne la réponse, pas d'artefacts) avant de l'ajouter au `manifest.json` du dossier. Une image refusée n'est pas affichée : le visuel actuel reste en place.

## Images à refaire en priorité

- Les leçons des thèmes 5 (règles de circulation) et 4 (autres usagers) : ce sont les plus visuelles.
- Les situations de `images-a-generer.csv` marquées « très haute ».
