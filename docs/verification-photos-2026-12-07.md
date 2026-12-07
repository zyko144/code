# Images des situations et des leçons — 7 décembre 2026

304 photos produites avec l’outil intégré `image_gen`, inspectées visuellement et intégrées en WebP 1280 × 720 : 189 situations explicitement décrites par les lignes P de la banque et 115 leçons du fichier fourni. Le chiffre annoncé de 196 situations correspondait à une version antérieure à la suppression de doublons ; les 189 prompts présents ont tous leur image.

Les deux reprises demandées sont conservées : Q0856 (voiture sur l’anneau du giratoire, sens cohérent) et Q0918 (véhicule redressé). La revue a entraîné des reprises supplémentaires : insertion par la droite, sens de dépassement, lignes de stop continues, priorité à droite, panneau de descente A16, zone de rencontre avec 20, cycliste dans le rétroviseur et absence de compressions sur une victime qui respire.

Les leçons ont également été revues une par une. Treize images ont été reprises : panneaux d’entrée/sortie d’agglomération, priorité contradictoire, triangle dans un tunnel ou sur autoroute, compositions mécaniques, voyant airbag, secours et position latérale de sécurité.

## Fichiers et prompts

- Photos : `public/images/questions/` et `public/images/lessons/`.
- Prompts finaux, association, statut de revue et empreinte SHA-256 : `data/question-photos.json` et `data/lesson-photos.json`.
- Prompts initiaux des cours : `images-lecons-a-generer.csv`.
- Import : `scripts/import_question_photos.py` et `scripts/import_lesson_photos.py` ; seuls les fichiers acceptés sont activés.
- Les photos des questions sont associées au texte, pour résister aux déplacements des identifiants. Les photos des leçons sont associées au thème et au sous-thème. Le build vérifie les empreintes des fichiers.

## Vérifications

Build de la banque et des cours ; contrôle des illustrations des 1 493 questions ; tests d’association après renumérotation et de refus d’une photo appartenant à un autre texte ; contrôle des fichiers et manifestes de leçons. Rendu du cours contrôlé dans le navigateur à 390 pixels : image chargée, aucun débordement horizontal. Grille des panneaux contrôlée sur ordinateur, avec conservation du dimensionnement et des fonds transparents.

Correction liée à la revue : le signal conditionnel R16 est une flèche **jaune clignotante**, corrigée dans la question et la leçon qui indiquaient verte. Référence : [Code de la route, article R412-32](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049319423/2026-08-24).

Cette revue visuelle ne constitue pas une validation professionnelle de toute la banque. Les images et questions restent des supports pédagogiques non officiels.
