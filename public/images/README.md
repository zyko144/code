# Illustrations des questions

Les images de `scenes/` sont des créations originales générées avec l'outil intégré ImageGen : photos synthétiques réalistes et illustrations colorées. Aucune photo n'a été reprise de Google ou d'une autre plateforme de Code de la route.

Chaque scène est enregistrée en WebP, 1280 × 720. Les questions proches partagent une même scène thématique. Les panneaux, feux, voyants et plans de circulation précis restent les SVG du projet.

`illustrations.json` associe explicitement les identifiants et les énoncés des questions aux fichiers et à leurs descriptions accessibles. Les visuels déjà présents dans la banque restent prioritaires. Une photo individuelle ajoutée dans `manifest.json` reste prioritaire sur les deux types de visuel.

Les prompts et les styles de création sont conservés dans `scripts/illustrations.json`. Les associations par sous-thème sont dans `scripts/build_illustrations.py` et les exceptions par énoncé dans `scripts/illustration-overrides.json`. Les illustrations posent le contexte de la question ; elles n'affichent pas les réponses chiffrées. Les images de premiers secours ne constituent pas une démonstration pas à pas des gestes.

## Nouvelles questions

La reconstruction de la banque reconstruit aussi les associations d'images. Les exceptions suivent les énoncés, et non les numéros : insérer une question dans un thème ne décale donc pas les visuels des autres questions.

Le navigateur dispose aussi d'index par énoncé et par sous-thème. Une nouvelle question d'un sous-thème existant reçoit une scène adaptée même si elle est ajoutée directement à `questions.json` sans reconstruire le manifeste. Cela réutilise une image existante ; cela ne lance pas une génération IA dans le navigateur. Un sujet entièrement nouveau demande l'ajout d'une scène et de son association dans le catalogue. Le script signale explicitement tout sous-thème sans illustration plutôt que de lui attribuer une image au hasard.

Après une modification de la banque : `python scripts/build.py`. Pour reconstruire seulement les associations : `python scripts/build_illustrations.py`. Pour vérifier la couverture, les chemins locaux et le rendu de toute la banque : `node scripts/check_illustrations.cjs`.

Les images sont servies localement, sans hotlink, et mises en cache par le service worker lors de leur consultation. Les descriptions ne reprennent aucune donnée personnelle réelle.

## Vérification du 06/12/2026

Les 85 scènes ont été contrôlées une par une (conduite à droite, cohérence avec les questions, absence de texte lisible donnant la réponse, absence de marque).

- Logos de constructeurs floutés sur `phone.webp`, `pollution.webp` et `lock.webp`.
- 33 questions réassociées à une scène neutre parce que l'image montrait la bonne réponse (position latérale de sécurité, victime couverte et rassurée, massage cardiaque, gilet à portée de main, conducteur qui se calme, pause sur une aire, véhicule qu'on verrouille…) ou ne correspondait pas à la situation (car scolaire, stationnement en montée, flèche verte au feu, motard au sol). Ces choix sont dans `scripts/illustration-overrides.json`.
- Point d'attention restant : `suspension.webp` est une vue en coupe stylisée, compréhensible mais moins réaliste que les autres scènes.
