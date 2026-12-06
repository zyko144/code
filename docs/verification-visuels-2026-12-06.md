# Vérification des panneaux et des situations — 6 décembre 2026

## Panneaux

67 panneaux routiers du catalogue de l’application disposent désormais d’un fichier local. Chaque rendu a été inspecté dans le navigateur : forme, bordure, couleurs, pictogramme, orientation, code et signification. Les sources réglementaires IISR sont conservées dans `public/images/signs/sources.json`, avec une entrée et une empreinte SHA-256 par panneau. Les auteurs et licences Wikimedia figurent également sur `public/images/signs/credits.html`.

Les SVG Wikimedia disponibles sont conservés sans modification dans les fichiers sources. Pour les autres, les modèles sont extraits des annexes IISR diffusées par le Cerema ; leur définition graphique est parfois inférieure à celle des SVG. EB20 est un tracé original conforme au modèle. L’intégration en scène ajoute le viewBox manquant de deux fichiers et préfixe leurs identifiants internes.

Corrections pédagogiques : A2a annonce un **cassis ou un dos-d’âne** ; l’ancien C2 « Hôpital » est remplacé par **CE1, poste de secours**, et la question correspondante est corrigée. La suppression de C2 figure à l’article 5 de l’arrêté du 31 juillet 2002 : https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000002044410.

B15 et C18 ont été contrôlés séparément : flèche montante rouge à droite pour B15 ; flèche montante blanche à droite pour C18. B21c1/c2 indiquent le changement de direction à l’intersection ; B21a1 le contournement par la droite. L’exception B3 concerne les deux-roues sans side-car.

## Situations

84 nouvelles questions originales, chacune avec une scène SVG distincte, complètent les 960 questions présentes avant cette modification : **1 044 questions au total**. Les données éditables sont dans `data/situations-illustrees.json` ; le DSL, la banque, le seed et les SVG sont reconstruits par `python scripts/build.py`.

Les 84 scènes ont été inspectées dans une galerie navigateur, puis une nouvelle question a été jouée et corrigée dans l’application à 390 px, en thèmes clair et sombre. La revue a corrigé le cadrage du STOP et de C107, le positionnement du cycliste près de la portière, et la représentation du véhicule suiveur. Un changement de scène invalide son empreinte de revue et bloque sa reconstruction tant qu’elle n’a pas été inspectée de nouveau.

Le registre `public/images/situations/review.json` associe chaque scène à sa question, son panneau éventuel, la règle et sa source. Les références comprennent les annexes IISR et les articles R415-2, R415-5 à R415-11, R412-11, R412-19/20, R412-30/31, R414-4 et R417-7 du Code de la route. Le cas B26 comporte explicitement « Chaînes à neige obligatoires » conformément à l’arrêté du 23 juin 2021 : https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000043775753. Le cas autoroutier sous pluie applique R413-2 : https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000042240048/.

Les questions restent des contenus pédagogiques non officiels. Cette revue technique et documentaire ne constitue pas une validation par un enseignant de la conduite.

## Contrôles reproductibles

```
python scripts/build.py
node scripts/check_illustrations.cjs
node --check public/app.js
node --check public/sign-assets.js
node --check public/situations.js
node --check public/sw.js
```

Le build contrôle les empreintes des panneaux, les références SVG locales, les images manquantes, les doublons, les bonnes réponses et la couverture des sous-thèmes par les cours. Les scènes ne contiennent ni dépendance distante ni réponse indiquée comme telle. Le service worker inclut les bibliothèques de scènes pour leur disponibilité hors connexion.

## Détourage des fonds extérieurs

Les 20 reproductions sur planche conservent leurs pixels et leurs parties blanches internes ; un clip SVG retire le fond extérieur selon la forme du panneau (triangle, disque ou rectangle à coins arrondis). AB7 est désormais un dessin vectoriel transparent, sa barre noire reste contenue dans le losange. Les familles ont été inspectées sur le thème sombre. Les scènes utilisant ces panneaux et leurs empreintes ont été régénérées.
