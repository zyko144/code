# Illustrations des questions

Les images de `scenes/` sont des créations originales générées avec l'outil intégré ImageGen : photos synthétiques réalistes et illustrations colorées. Aucune photo n'a été reprise de Google ou d'une autre plateforme de Code de la route.

Chaque scène est enregistrée en WebP, 1280 × 720. Les questions proches partagent une scène thématique ; elles ne correspondent pas à 847 photographies différentes. Les panneaux, feux, voyants et plans de circulation précis restent les SVG du projet.

`illustrations.json` associe explicitement les identifiants et les énoncés des questions aux fichiers et à leurs descriptions accessibles. Les 152 visuels déjà présents dans la banque restent prioritaires. Une photo individuelle ajoutée dans `manifest.json` reste prioritaire sur les deux types de visuel.

Les prompts et les styles de création sont conservés dans `scripts/illustrations.json`. Les associations par sous-thème sont dans `scripts/build_illustrations.py` et les exceptions par énoncé dans `scripts/illustration-overrides.json`. Les illustrations posent le contexte de la question ; elles n'affichent pas les réponses chiffrées. Les images de premiers secours ne constituent pas une démonstration pas à pas des gestes.

## Nouvelles questions

La reconstruction de la banque reconstruit aussi les associations d'images. Les exceptions suivent les énoncés, et non les numéros : insérer une question dans un thème ne décale donc pas les visuels des autres questions.

Le navigateur dispose aussi d'index par énoncé et par sous-thème. Une nouvelle question d'un sous-thème existant reçoit une scène adaptée même si elle est ajoutée directement à `questions.json` sans reconstruire le manifeste. Cela réutilise une image existante ; cela ne lance pas une génération IA dans le navigateur. Un sujet entièrement nouveau demande l'ajout d'une scène et de son association dans le catalogue. Le script signale explicitement tout sous-thème sans illustration plutôt que de lui attribuer une image au hasard.

Après une modification de la banque : `python scripts/build.py`. Pour reconstruire seulement les associations : `python scripts/build_illustrations.py`. Pour vérifier la couverture, les chemins locaux et le rendu des 847 questions : `node scripts/check_illustrations.cjs`.

Les images sont servies localement, sans hotlink, et mises en cache par le service worker lors de leur consultation. Les descriptions ne reprennent aucune donnée personnelle réelle.
