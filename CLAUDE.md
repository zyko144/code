# Drivo (ex-CodeRoute) — prompt de continuation

> Ce fichier est lu au début de chaque session de travail sur ce dépôt.
> Il décrit l'état réel du projet, les règles à respecter et la feuille de route pour en faire une application publiable.

## 1. Le produit

**Drivo** (nom choisi le 07/12/2026, anciennement CodeRoute ; affiché via `public/config.js`, `manifest.webmanifest`, `index.html`) est une plateforme **100 % gratuite** pour apprendre le Code de la route français et préparer l'examen théorique général (ETG).
Modèles à suivre pour la logique et l'organisation : **Code Rousseau, Stych, En Voiture Simone**. Le contenu, le design et les visuels sont originaux : on ne copie jamais leurs questions, textes ni images.

- En ligne : **https://drivo-code.vercel.app** : la racine redirige vers le site de présentation `/site` (script en tête de `index.html`), sauf appli installée, `?source=app` (start_url, boutons « Ouvrir l'appli ») ou lien avec `#` (défis, amis, transfert, connexion). Supabase Auth : Site URL = drivo-code, Redirect URLs = drivo-code/** et coderoute-silk/** (réglé le 07/12/2026). Vercel, projet `drivo` (ex-`coderoute`), équipe `wsdf`. L'ancienne adresse https://coderoute-silk.vercel.app marche toujours (ne pas la rediriger : la progression invitée est liée à l'adresse). `drivo.vercel.app` et `drivo-app.vercel.app` appartiennent à d'autres. Chaque push sur `main` est mis en ligne automatiquement.
- Dépôt : `zyko144/code`.
- Base de données : Supabase, projet `mumzklxcyeycpzzlngdr`. Ce projet est **sur un autre compte** que celui relié à Claude : les outils MCP Supabase n'y ont pas accès. Le SQL doit être exécuté par le propriétaire dans le SQL Editor.

## 2. Façon de travailler avec le propriétaire

- Il écrit en français, de façon familière : réponds en français, court et concret.
- **Pousse sur `main` sans attendre son feu vert** : il l'a demandé explicitement. Lance d'abord `python3 scripts/build.py` et un test navigateur.
- Il veut un rendu « grosse appli » professionnel, pas un rendu « fait par IA ». À éviter : emojis décoratifs, barres d'accent inutiles, textes en dégradé partout, gadgets.
- Identité visuelle : **dégradé bleu → violet** (`#4f7cff` → `#8b5cf6`), avec des cartes en dégradé animé (`.aurora`, `.tile`). Thèmes clair et sombre.
- Il génère des images avec ChatGPT et les ajoute lui-même. Ton rôle est de **vérifier chaque image** avant de l'activer (voir §6).
- Ne jamais présenter les questions comme officielles ni comme validées par un professionnel tant qu'elles ne le sont pas.

## 3. Architecture (site statique, sans étape de build côté Vercel)

```
public/                    servi tel quel par Vercel (vercel.json → outputDirectory: public)
  index.html               structure + script qui applique le thème avant l'affichage
  styles.css               design system complet (variables, sombre/clair, animations)
  app.js                   toute l'application (vanilla JS, routeur par hash)
  signs.js                 visuels SVG dessinés à la main : panneaux, feux, voyants, scènes vues de dessus
  sign-info.js             nom, famille et signification de chaque panneau
  config.js                nom de l'appli, URL et clé *publishable* Supabase (jamais la clé secrète)
  questions.json           GÉNÉRÉ par scripts/build.py, ne pas modifier à la main
  images/questions/        photos des questions (Q0123.webp) + manifest.json (liste des ids actifs)
  images/signs/            panneaux en image (clé.svg) + manifest.json (liste des clés actives)
  sw.js, manifest.webmanifest   PWA : installable, cache hors connexion
data/c01.txt … c10.txt     questions par thème (format DSL ci-dessous)
data/csituations.txt       questions « Dans cette situation… » (plusieurs thèmes, en-têtes C)
data/lessons/lXX.txt       cours : L sous-thème, I intro, R règle, X exemple, ! piège, S résumé, T astuce, V visuel
data/fiches.txt            fiches : F slug|titre|sous-titre, T ligne de tableau (1re = en-tête), - puce, N note
scripts/build.py           contrôle qualité + questions.json + supabase/seed.sql + images-a-generer.csv
supabase/migrations/       schéma SQL et règles RLS
supabase/seed.sql          import de la banque dans la table questions
images-a-generer.csv       une ligne par photo à créer, avec un prompt prêt à coller
```

Les ids de questions (`Q0001`…) sont attribués dans l'ordre des fichiers triés, puis dans l'ordre du fichier.
**On ajoute toujours les nouvelles questions à la FIN d'un fichier**, ou dans un nouveau fichier dont le nom se trie après les autres (ex. `cz_…txt`). Sinon les ids se décalent, et avec eux la progression des utilisateurs, les photos et les séries.

### Format des questions

```
C 4                                   ← thème (1 à 10), valable jusqu'au prochain C
Q Sous-thème|difficulté 1-3|Énoncé
+ bonne réponse          (une ou plusieurs)
- mauvaise réponse
E Explication (obligatoire)
I clé_visuel             (facultatif : clé de public/signs.js)
T Astuce                 (facultatif)
P Description de la photo à générer   (facultatif : va dans images-a-generer.csv)
```

Le build refuse : moins de 2 réponses, aucune bonne réponse, toutes les réponses justes, explication manquante, image inconnue, doublon exact, thème de moins de 80 questions.

### Logique d'apprentissage (déjà en place)

- **Séries numérotées**, comme dans les applis d'auto-école. Le contenu de chaque série est fixe (tirage pseudo-aléatoire à graine) et les séries font tourner toute la banque :
  - 30 examens blancs (40 questions, 4 par thème, 30 min, réussite à 35/40, sans correction avant la fin en mode officiel). Par thème : 3 questions « type examen » (`examLike` : difficulté 3, plusieurs réponses ou « situation ») + 1 question de difficulté ≥ 2. Même logique pour l'examen aléatoire. Option « 20 secondes par question » (`session.perQ`, `S.perQ`) : passage automatique, pas de retour arrière, mode officiel forcé ;
  - 70 séries de 40 questions (tous thèmes, sans chrono, corrections à la fin par défaut) ;
  - 60 séries de 10 questions par thème (correction immédiate). Passées de 20 à 10 le 06/12/2026 : les anciens scores de thème sont effacés au chargement (`dropOldTheme`).
  Constantes dans `SERIES` (app.js). Les scores sont dans `S.sres[clé]`.
  **Contenu figé dans `public/series.json`** (généré le 06/12/2026 par `scripts/freeze_series.cjs`) : ajouter des questions ne modifie plus les séries. Le build refuse un id inconnu dans ce fichier : **ne jamais supprimer une question** (la corriger à la place). Pour tout régénérer volontairement : relancer `scripts/freeze_series.cjs` (les anciens scores ne correspondront plus).
- Tirage 100 % aléatoire partout (examen aléatoire, séries aléatoires, thèmes) : pas de choix de difficulté ni de nombre de questions (demandé par le propriétaire).
- Chaque question affiche « Une seule bonne réponse » ou « Plusieurs réponses possibles ». Pour une question à réponse unique, cocher une autre réponse remplace la première.
- Corrections (bilan et examens revus) : filtre « Mes erreurs » par défaut, légende, chaque réponse étiquetée (juste, fausse, bonne réponse oubliée), explication et lien vers la leçon.
- Correction stricte : une question à plusieurs réponses n'est juste que si toutes les bonnes réponses sont cochées, et elles seules.
- Répétition espacée (boîtes 0 à 5 : 0, 1, 3, 7, 15, 30 jours), pages Mes erreurs, Mes favoris, Révision du jour.
- Mes erreurs : compteurs (à retravailler, ratées plusieurs fois, corrigées en 7 jours via `S.fixed[jour]`), sous-thèmes les plus ratés (leçon + révision ciblée), tri Récentes / Les plus ratées, filtre par thème, chaque erreur affiche toutes les réponses étiquetées (juste, fausse, bonne réponse non cochée), un encadré « Pourquoi c’est faux », l’explication visible et le bouton « Retenter cette question ». Une question sort de la liste dès qu'elle est réussie.
- Progrès : résumé avec courbe animée (examens / séries / réussite par jour), « À revoir » (plan du jour, sous-thèmes sous 75 %, questions ratées plusieurs fois, sous-thèmes jamais travaillés), thèmes, « Suis-je prêt ? » (critères explicables, jamais de probabilité inventée), réglages.
- Parcours guidé (Cours › Parcours) : un thème est validé quand ses leçons sont lues, leurs mini-quiz faits (`S.lquiz`) et une série de 10 réussie à 8/10 au moins. Badges dans `S.badges`. L'examen blanc final se débloque après les 10 thèmes (les examens blancs restent accessibles).
- Analyse des 5 derniers examens (page Examens) : temps par question (`exam.qt`, en secondes, plafonné à 180 s), erreurs fréquentes par sous-thème avec lien vers la leçon.
- Rappel quotidien : **vraies notifications push** (Web Push). Activé par défaut (`S.remind.on`, `set:true` quand l'utilisateur a choisi lui-même). L'autorisation est demandée à la fin de la présentation, par une bannière sur l'accueil (`remindBanner`) ou dans Réglages. Abonnements dans Supabase (`supabase/migrations/0003_push.sql`, exécutée le 07/12/2026 : table `push_subscriptions` + fonctions `push_upsert`, `push_touch`, `push_delete`, `push_due` protégée par le secret de `push_config`). Envoi : `api/remind.js` (fonction Vercel, dépendance `web-push` dans `package.json`), appelée par 4 crons quotidiens (`vercel.json`, 8/12/18/20 h heure d'hiver de Paris ; ~1 h plus tard en été). Variables Vercel : `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PUSH_SECRET`, `CRON_SECRET`. Pas de rappel les jours où l'utilisateur a déjà répondu (`push_touch`). **Test à tous les abonnés** : `GET /api/remind?test=1` avec l'en-tête `Authorization: Bearer <CRON_SECRET>` (fonction `push_all`, migration `0007_push_test.sql`, exécutée). Attention : sur iPhone, l'appli installée et Safari ont des réglages séparés ; l'heure du rappel doit être choisie dans l'appli installée. iPhone : seulement avec l'appli installée (iOS 16.4+).
- Mises à jour : `sw.js` revérifié à chaque retour dans l'appli (`reg.update()`), rechargement automatique dès qu'une nouvelle version est active, jamais pendant une question (`#jouer`). Changer `CACHE` dans `sw.js` à chaque modification.
- Ajouts du 07/12/2026 (migration `supabase/migrations/0004_social_admin.sql`, exécutée le 07/12/2026 ; droits admin : `insert into public.admins select id from auth.users where email = '…';`) :
  - Révision express `#express` : 5 questions (à revoir, puis erreurs, puis aléatoire), ouverte par la notification de rappel.
  - Mes points faibles `#faibles` : 10 sous-thèmes les plus ratés (`weakSubs`) avec 3 règles et le piège de la leçon, entraînement ciblé, impression.
  - Date d'examen `S.examDate` (Réglages) : compte à rebours sur l'accueil, objectif conseillé `goalEff()` = questions non maîtrisées / jours restants (plafond 150, jamais sous `S.goal`).
  - Lecture vocale (`Speech`, speechSynthesis fr-FR ; voix française choisie via `onvoiceschanged`, texte découpé en phrases, références gardées pour éviter le bug de Chrome, message d'aide si aucun son au bout de 2,5 s)  : **lecture automatique** de chaque question (énoncé, réponses, puis « Attention : plusieurs réponses possibles » à la fin) et de la correction quand elle s'affiche ; bouton haut-parleur = couper / remettre la voix (`S.voice`, activée par défaut) ; « Écouter » dans les corrections.
  - Défi entre amis `#defi-<base64url>` : le lien contient pseudo, titre, score et ids des questions ; résultat comparé (`challengeBanner`). Sans serveur.
  - Changer d'appareil sans compte : `transfer_put` / `transfer_take` (code 8 caractères, 30 min, usage unique), Réglages › Envoyer / Recevoir, lien `#transfert-CODE`.
  - Amis `#amis` (compte requis) : profil (`profile_me`, pseudo, code ami 6 caractères), `friend_add`, `friend_remove`, classement `friends_board` calculé côté serveur depuis `user_progress` (`progress_summary`).
  - Espace admin `#admin` (si `admin_is()`) : membres avec e-mail, inscription, dernière activité, vues, réussite, semaine, examens, séries, jours de suite (`admin_members`) ; signalements avec changement de statut (`admin_reports`, `admin_report_status`).
- Ajouts du 07/12/2026, lot 2 (migration `0005_stats_edit.sql`, exécutée) : « x/1493 vues » sur l'accueil ; bouton « Conditions réelles » (compte à rebours puis examen 20 s/question, `realExam`) ; Questions pièges `#pieges` (`question_stats` agrégé sur tous les comptes : ≥ 3 réponses et ≥ 30 % d'échecs, complété par des questions difficiles non maîtrisées) ; Cartes mémo panneaux `#cartes` (`S.cards[clé] = {box, last}`, 20 cartes par session) ; Badges (`ACH`, `S.ach`, onglet Progrès › Badges, `checkAch`) ; admin : onglet Questions (les plus ratées, recherche, modifier), « Modifier la question » depuis un signalement (`question_overrides` lue par tous au chargement, `applyOverrides`, cache `drivo_ovr` ; à reporter un jour dans `data/*.txt`), graphique d'activité 30 jours (`admin_activity`).
- Ajouts du 07/12/2026, lot 3 (migration `0006_exam_date_push.sql`, exécutée) : Cours › Outils (`coursPage('outils')`) avec Glossaire `#glossaire` (`GLOSS`, d'après R110-2), Distance d'arrêt `#arret` (règles du code : dizaines × 3, dizaines², + moitié si mouillé), Jeu panneaux 60 s `#jeu` (`S.signRecord`, erreur = −3 s), Le jour de l'examen `#jour-j` (infos Service-Public F33694 vérifiées le 07/12/2026 : 40 QCM, 35 justes, convocation + identité, résultat par mail ou courrier, 5 ans, 30 €), Mon résultat `#resultat` (`S.examResult`, badge « Code obtenu ») ; notifs la veille (→ `#faibles`) et le lendemain de l'examen (→ `#resultat`) envoyées à 18 h par `api/remind.js` (`push_set_exam`, `push_exam_due`) ; « Partager en image » sur le bilan (`shareImage`, PNG 1080×1920) ; QR code d'invitation sur la page Amis.
- Site de présentation `public/site/index.html` (servi sur `/site`, 07/12/2026) : page autonome (CSS/JS intégrés), maquette de smartphone en CSS (`.dev` : cadre titane, Dynamic Island, boutons, barre d'état ; aucun logo ni nom de marque), vraies captures de l'appli dans `public/site/img/*.webp` (à régénérer quand l'interface change), image de partage `site/img/og.png` (1200×630). Bouton « Installer » : invite native (`beforeinstallprompt`) sur Android/ordinateur, sinon étapes iPhone (Safari) ou Android, QR code sur ordinateur. Chiffres affichés réels (1 493 questions, 115 leçons, 30 examens, 85 panneaux) : les mettre à jour si la banque change. `robots.txt`, `sitemap.xml`. Les liens de partage de l'appli (#installer) pointent vers `/site`.
- Chaque examen enregistre ses questions et réponses : il peut être revu depuis Examens › Mes résultats (`#examen-r<timestamp>`).
- Installation sans store (PWA) : icônes PNG (`public/icons/`, générées depuis `icon.svg` et `maskable.svg`), page `#installer` (Android, iPhone, ordinateur, QR code via `public/vendor/qrcode.js`, partage), bannière sur l'accueil (masquable, `S.installHide`), bouton natif via `beforeinstallprompt`.
- Appli installée sur ordinateur : `display_override: window-controls-overlay` dans le manifeste, barre de titre maison `#wco` (nom, page courante, Retour, Suivant, Accueil, Actualiser ; les boutons système réduire/agrandir/fermer restent à droite), barres de défilement masquées en mode appli, titre de fenêtre « Drivo ».
- Premier lancement : 3 écrans de présentation (`onboarding()`, `S.onboarded`), seulement si aucune réponse enregistrée.
- Révision du jour : explique pourquoi chaque question revient (ratées, à consolider, à ancrer) et annonce les révisions de demain et de la semaine.
- Hors connexion : questions, cours et séries en cache ; bouton « Télécharger les images » (Réglages) qui remplit le cache `coderoute-media`. Le service worker s'enregistre aussi sur localhost pour les tests.
- Compte : statut « Synchronisé à HH:MM » et bouton « Synchroniser maintenant » dans Réglages.
- Images des leçons : `images-lecons-a-generer.csv` (généré par le build), fichiers `public/images/lessons/c05-priorite-a-droite.webp` + `manifest.json`. Guide ChatGPT : `docs/prompt-images.md`.
- Mode invité (localStorage `coderoute_v1`). Avec un compte Supabase, la progression est synchronisée dans `user_progress`, et la fusion avec la progression locale se fait toujours après confirmation.
- Effets : confettis si juste, tremblement + flash rouge + vibration si faux, transitions, compteurs animés. Tout est coupé si `prefers-reduced-motion` est activé.

- Illustrations : une question « Dans cette situation » ne doit pas recevoir une scène générique qui contredit l'énoncé. Corriger via `scripts/illustration-overrides.json` (scène plus juste ou `{"svg": "sc_…"}`) ; `scripts/check_illustrations.cjs` exige un visuel pour chaque question.

- Les 84 situations illustrées du propriétaire (`data/situations-illustrees.json`, `scripts/build_situations.cjs`) sont protégées par une empreinte : ne pas modifier leurs questions ni `public/signs.js` sans nouvelle inspection visuelle.

## 4. Règles de qualité (non négociables)

1. Aucune fausse statistique, aucun faux avis, aucune probabilité de réussite inventée.
2. Règles du Code vérifiées sur Légifrance, Service-Public.fr ou la Sécurité routière avant d'écrire une question qui dépend d'un chiffre ou d'une date. En cas de doute, ne pas écrire la question.
3. Questions originales : ne jamais les présenter comme « tombées à l'examen ».
4. Pas de bouton décoratif sans fonction, pas de page vide, pas de contenu provisoire en production.
5. Mobile d'abord : aucun débordement horizontal à 360 px, zones tactiles d'au moins 44 px.
6. Accessibilité : contraste suffisant dans les deux thèmes, focus visible, navigation au clavier (A/B/C/D + Entrée pendant les questions).
7. Clé secrète Supabase interdite dans le code. RLS activée sur toutes les tables.
8. Avant chaque push : `python3 scripts/build.py`, `node --check public/*.js`, puis un test Playwright (accueil, une série, un examen 35/40 = réussi, pages en sombre et en clair, largeur 390 px).

## 5. État Supabase (à faire par le propriétaire si ce n'est pas encore fait)

1. SQL Editor : exécuter `supabase/migrations/0001_init.sql`, puis `supabase/seed.sql`.
2. Authentication › URL Configuration : *Site URL* = `https://drivo-code.vercel.app`, *Redirect URLs* = les deux adresses (drivo-code et coderoute-silk).
3. Vérifier ensuite la synchronisation : créer un compte, répondre à 3 questions, se connecter sur un autre navigateur.

## 6. Images générées par IA : procédure de vérification

**Photos de questions** (`images-a-generer.csv`) : 1280×720, WebP, nommées `Qxxxx.webp`.
**Panneaux** : de préférence les SVG officiels du domaine public sur Wikimedia Commons (catégorie « Diagrams of road signs of France »), plus fiables que des panneaux générés. Fichier `public/images/signs/<clé>.svg`, où la clé est celle de `signs.js` (ex. `stop`, `v50`, `cedez_sens`).

Pour chaque image reçue, regarder l'image elle-même (outil Read) et vérifier :
- **Panneaux** : forme, couleurs, bordure et symbole conformes au modèle français ; sens des flèches (ex. B15 : flèche rouge vers le haut à droite, noire vers le bas à gauche ; C18 : l'inverse en blanc et rouge) ; aucun texte parasite.
- **Photos** : conduite à droite, plaques et panneaux français, aucun texte lisible qui donne la réponse, scène cohérente avec l'énoncé et la bonne réponse, pas de marque ni de personne reconnaissable, pas d'artefacts (mains, roues, lignes au sol incohérentes).
- Si l'image est conforme, ajouter son id ou sa clé dans le `manifest.json` correspondant. Sinon, la refuser en expliquant pourquoi : le SVG reste affiché.

## 7. Feuille de route pour une application publiable

**P0 : indispensable avant d'ouvrir au public**
- [x] Supabase : migration exécutée et URLs d'authentification réglées le 06/12/2026 (via le navigateur du propriétaire). Reste : test de bout en bout avec un vrai compte ; seed facultatif.
- [ ] Compléter les mentions légales et la page confidentialité : les champs entre crochets ne doivent pas rester vides (éditeur, contact).
- [ ] Relecture humaine de la banque, idéalement par un enseignant de la conduite. Ajouter un statut par question (`validation_status`) et n'utiliser dans les examens blancs que les questions vérifiées.
- [ ] Vérifier et intégrer les images générées (§6).
- [x] Nom choisi : **Drivo** (07/12/2026). Les clés techniques gardent l'ancien nom pour ne pas perdre la progression (`coderoute_v1`, `CODEROUTE_CONFIG`, caches `coderoute-*`) : ne pas les renommer. Adresse : drivo-code.vercel.app (07/12/2026) ; reste éventuellement un vrai domaine. Le logo du site (barre latérale, barre de titre) reprend l'icône de l'appli : triangle + point d'exclamation sur dégradé.

**P1 : parité avec Code Rousseau / Stych / En Voiture Simone**
- [x] **Cours et fiches de révision** : 115 leçons (une par sous-thème) dans `data/lessons/l01…l10.txt`, 10 fiches dans `data/fiches.txt`, générés dans `public/lessons.json`. Chaque nouveau sous-thème de question doit avoir sa leçon (le build le vérifie). À enrichir : schémas dédiés par leçon.
- [x] Table `question_reports` (migration 0002, exécutée le 06/12/2026) + bouton « Signaler » (questions et corrections). Insertion seule pour anon/authenticated, aucune lecture depuis l'appli : les signalements se lisent dans Supabase › Table Editor. File d'attente locale `S.pendingReports` si hors connexion.
- [ ] Espace admin protégé (rôle admin dans Supabase) : liste, recherche, édition, statuts (brouillon → à vérifier → vérifiée → publiée → à corriger → archivée), import et export JSON, détection des doublons proches.
- [ ] Atteindre 1 500 questions avec au moins 30 % de questions à plusieurs réponses. État au 07/12/2026 : 30 % de questions à plusieurs réponses (450/1 493), objectif atteint en ajoutant une 2e bonne réponse vérifiée à 183 questions existantes. 1 493 questions après suppression de 72 doublons (dont `data/czz1…czz7`, triés après `cz_scenes_verifiees.txt`), 18 % à plusieurs réponses. 1 283 questions ont 3 choix ; celles qui restent à 2 choix sont des oui/non ou les situations illustrées du propriétaire. Tout nouveau fichier doit se trier après `czz7_multi.txt` (ex. `czz8_…`). Les nouvelles situations ont une ligne P : photos à générer dans `images-a-generer.csv`.
- [x] Hors connexion : bouton « Télécharger les images » et statut de synchronisation visible (testé : série complète jouée sans réseau).
- [x] Historique détaillé d'un examen (revoir ses réponses d'un ancien examen).

**P2 : finitions et croissance**
- [x] Tests automatisés : `NODE_PATH=$(npm root -g) node --test tests/app.test.cjs` (Playwright global). Correction stricte, cohérence de la banque, séries figées, 4 par thème, répétition espacée, fusion des progressions, examen 35/40.
- [x] Page d'accueil publique `/site` (présentation, FAQ, installation), image Open Graph, sitemap (07/12/2026).
- [ ] Mesure d'audience respectueuse de la vie privée (Vercel Web Analytics), sans cookies publicitaires.
- [x] Audit d'accessibilité axe-core le 07/12/2026 : 0 violation sur 17 pages dans les deux thèmes (couleurs `--ok-t`, `--ko-t`, `--warn-t` pour les textes). Reste : test réel avec un lecteur d'écran.
- [ ] Migration éventuelle vers Next.js si l'admin et les cours l'exigent. Garder les mêmes ids et le même format de données.

## 8. Commandes utiles

```bash
python3 scripts/build.py                     # contrôle + génération
cd public && python3 -m http.server 8790     # aperçu local : http://localhost:8790
git add -A && git commit -m "…" && git push  # mise en ligne automatique sur Vercel
```
