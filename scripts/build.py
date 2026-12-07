#!/usr/bin/env python3
"""Parse data/c*.txt -> public/questions.json, avec contrôle qualité."""
import json, re, sys, glob, unicodedata, subprocess

CATS = [
    (1, "legal", "Dispositions légales"),
    (2, "conducteur", "Le conducteur"),
    (3, "route", "La route"),
    (4, "usagers", "Les autres usagers"),
    (5, "reglementation", "Réglementation générale et divers"),
    (6, "quitter", "Précautions en quittant son véhicule"),
    (7, "mecanique", "Éléments mécaniques liés à la sécurité"),
    (8, "equipements", "Équipements de sécurité"),
    (9, "environnement", "Véhicule et environnement"),
    (10, "secours", "Premiers secours"),
]

def norm(t):
    t = unicodedata.normalize("NFKD", t.lower())
    return re.sub(r"[^a-z0-9 ]", "", "".join(c for c in t if not unicodedata.combining(c))).strip()

subprocess.run([sys.executable, 'scripts/build_signs.py'], check=True)
subprocess.run(['node', 'scripts/build_situations.cjs'], check=True)

# clés d'images existantes (lecture de signs.js)
src = open("public/signs.js", encoding="utf-8").read()
src += open('public/situations.js', encoding='utf-8').read()
keys = set(re.findall(r"^\s{4}([a-z0-9_]+):", src, re.M)) | set(re.findall(r"\b(v(?:30|50|70|80|90|110|130)):", src))
keys |= set(re.findall(r'"(sc_quiz_[0-9]+)":', src))
keys |= set(re.findall(r"\bL\.([a-z0-9_]+)\s*=", src))

errors, qs = [], []
for path in sorted(glob.glob("data/c*.txt")):
    cat = None; cur = None
    def flush():
        global cur
    for ln, raw in enumerate(open(path, encoding="utf-8"), 1):
        line = raw.rstrip("\n")
        if not line.strip(): continue
        tag, rest = line[:1], line[2:].strip()
        if tag == "C": cat = int(rest); continue
        if tag == "Q":
            sub, diff, text = rest.split("|", 2)
            cur = {"cat": cat, "sub": sub.strip(), "diff": int(diff), "q": text.strip(), "a": [], "c": [], "e": "", "src": f"{path}:{ln}"}
            qs.append(cur); continue
        if cur is None: errors.append(f"{path}:{ln} ligne hors question"); continue
        if tag in "+-":
            if tag == "+": cur["c"].append(len(cur["a"]))
            cur["a"].append(rest)
        elif tag == "E": cur["e"] = rest
        elif tag == "I": cur["img"] = rest
        elif tag == "T": cur["tip"] = rest
        elif tag == "P": cur["photo"] = rest
        else: errors.append(f"{path}:{ln} tag inconnu {tag!r}")

seen = {}
for i, q in enumerate(qs):
    q["id"] = f"Q{i+1:04d}"
    if len(q["a"]) < 2: errors.append(f"{q['src']} moins de 2 réponses")
    if not q["c"]: errors.append(f"{q['src']} aucune bonne réponse")
    if len(q["c"]) == len(q["a"]): errors.append(f"{q['src']} toutes les réponses sont justes")
    if not q["e"]: errors.append(f"{q['src']} explication manquante")
    if q["diff"] not in (1, 2, 3): errors.append(f"{q['src']} difficulté invalide")
    if len(set(map(norm, q["a"]))) != len(q["a"]): errors.append(f"{q['src']} réponses en double")
    if "img" in q and q["img"] not in keys: errors.append(f"{q['src']} image inconnue {q['img']}")
    k = norm(q["q"]) + "|" + "|".join(sorted(map(norm, q["a"])))
    if k in seen: errors.append(f"{q['src']} doublon de {seen[k]}")
    seen[k] = q["src"]

counts = {c: sum(1 for q in qs if q["cat"] == c) for c, _, _ in CATS}
print("Total:", len(qs), counts, "images:", sum(1 for q in qs if "img" in q), "multi:", sum(1 for q in qs if len(q["c"]) > 1))
for c, n in counts.items():
    if n < 80: errors.append(f"catégorie {c}: {n} questions (< 80)")
if errors:
    print("\n".join(errors)); sys.exit(1)

out = {
    "version": "2026-12-06",
    "status": "Questions pédagogiques originales, non officielles. Rédigées d'après la réglementation connue au 06/12/2026 ; relecture humaine recommandée avant usage officiel.",
    "categories": [{"id": c, "slug": s, "name": n, "subs": sorted({q["sub"] for q in qs if q["cat"] == c})} for c, s, n in CATS],
    "questions": [{k: v for k, v in q.items() if k not in ("src", "photo")} for q in qs],
}
with open("public/questions.json", "w", encoding="utf-8") as f:
    f.write('{"version":%s,"status":%s,"categories":%s,"questions":[\n' % (json.dumps(out["version"]), json.dumps(out["status"], ensure_ascii=False), json.dumps(out["categories"], ensure_ascii=False)))
    f.write(",\n".join(json.dumps(q, ensure_ascii=False) for q in out["questions"]))
    f.write("\n]}\n")
print("OK -> public/questions.json")


# ---------- Seed SQL pour Supabase ----------
def sq(v):
    if v is None: return "null"
    return "'" + str(v).replace("'", "''") + "'"
with open("supabase/seed.sql", "w", encoding="utf-8") as f:
    f.write("-- Généré par scripts/build.py — ne pas modifier à la main\n")
    f.write("insert into public.categories (id, slug, name, position) values\n")
    f.write(",\n".join(f"({c}, {sq(s_)}, {sq(n)}, {c})" for c, s_, n in CATS))
    f.write("\non conflict (id) do update set slug = excluded.slug, name = excluded.name;\n\n")
    for i in range(0, len(qs), 200):
        chunk = qs[i:i+200]
        f.write("insert into public.questions (id, category_id, subcategory, difficulty, question_text, answers, correct_answers, explanation, tip, image_key, validation_status, bank_version) values\n")
        f.write(",\n".join(
            f"({sq(q['id'])}, {q['cat']}, {sq(q['sub'])}, {q['diff']}, {sq(q['q'])}, {sq(json.dumps(q['a'], ensure_ascii=False))}::jsonb, '{{{','.join(map(str, q['c']))}}}', {sq(q['e'])}, {sq(q.get('tip'))}, {sq(q.get('img'))}, 'to_review', {sq(out['version'])})"
            for q in chunk))
        f.write("\non conflict (id) do update set category_id = excluded.category_id, subcategory = excluded.subcategory, difficulty = excluded.difficulty, question_text = excluded.question_text, answers = excluded.answers, correct_answers = excluded.correct_answers, explanation = excluded.explanation, tip = excluded.tip, image_key = excluded.image_key, bank_version = excluded.bank_version, updated_at = now();\n\n")
print("OK -> supabase/seed.sql")

# ---------- Liste des images à générer (ChatGPT) ----------
import csv
STYLE = ("Photo réaliste, vue depuis le siège conducteur d'une voiture en France, format paysage 16:9, "
         "lumière naturelle, aucun texte lisible ni logo, panneaux conformes à la signalisation française. ")
from build_illustrations import PHOTOS as VERIFIED_PHOTOS
with open("images-a-generer.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow(["id", "theme", "sous_theme", "priorite", "visuel_actuel", "question", "prompt_chatgpt", "nom_du_fichier"])
    for q in qs:
        if q['q'] in VERIFIED_PHOTOS:
            continue
        img = q.get("img") or ""
        situ = img.startswith("sc_") or "situation" in q["q"].lower() or "photo" in q
        if not (situ or q["sub"] in ("Piétons", "Cyclistes", "Intersections", "Autoroutes", "Brouillard", "Pluie", "Neige", "Accident de la route", "Stationnement en pente", "Virages", "Dépassements")):
            continue
        right = " / ".join(q["a"][i] for i in q["c"])
        scene = q.get("photo") or f"scène illustrant : « {q['q']} »"
        prompt = STYLE + f"Scène : {scene}. Ne rien écrire sur l'image et ne pas montrer la réponse en toutes lettres."
        prio = "très haute" if "photo" in q else ("haute" if situ else "normale")
        w.writerow([q["id"], CATS[q["cat"]-1][2], q["sub"], prio, img, q["q"], prompt, q["id"] + ".webp"])
print("OK -> images-a-generer.csv")

# Conserve les associations de visuels lors d'une reconstruction de la banque.
from build_illustrations import build as build_illustrations
build_illustrations()

# ---------- Cours et fiches de révision ----------
lessons, lerr = [], []
for path in sorted(glob.glob("data/lessons/l*.txt")):
    cat = None; cur = None
    for ln, raw in enumerate(open(path, encoding="utf-8"), 1):
        line = raw.rstrip("\n")
        if not line.strip(): continue
        tag, rest = line[:1], line[2:].strip()
        if tag == "C": cat = int(rest); continue
        if tag == "L":
            cur = {"cat": cat, "sub": rest, "intro": "", "rules": [], "ex": [], "trap": [], "sum": ""}; lessons.append(cur); continue
        if cur is None: lerr.append(f"{path}:{ln} hors leçon"); continue
        if tag == "I": cur["intro"] = rest
        elif tag == "R": cur["rules"].append(rest)
        elif tag == "X": cur["ex"].append(rest)
        elif tag == "!": cur["trap"].append(rest)
        elif tag == "S": cur["sum"] = rest
        elif tag == "T": cur["tip"] = rest
        elif tag == "V":
            if rest not in keys: lerr.append(f"{path}:{ln} visuel inconnu {rest}")
            cur["img"] = rest
        else: lerr.append(f"{path}:{ln} tag inconnu {tag!r}")
have = {(l["cat"], l["sub"]) for l in lessons}
for c, _, _ in CATS:
    for sub in sorted({q["sub"] for q in qs if q["cat"] == c}):
        if (c, sub) not in have: lerr.append(f"cours manquant : thème {c} / {sub}")
for l in lessons:
    if not (l["intro"] and l["rules"] and l["sum"]): lerr.append(f"cours incomplet : {l['sub']}")
fiches = []
cur = None
for ln, raw in enumerate(open("data/fiches.txt", encoding="utf-8"), 1):
    line = raw.rstrip("\n")
    if not line.strip(): continue
    tag, rest = line[:1], line[2:].strip()
    if tag == "F":
        slug, title, sub = rest.split("|", 2); cur = {"slug": slug, "title": title, "sub": sub, "blocks": []}; fiches.append(cur); continue
    if tag == "T":
        cells = rest.split("|")
        if cur["blocks"] and cur["blocks"][-1]["t"] == "table": cur["blocks"][-1]["rows"].append(cells)
        else: cur["blocks"].append({"t": "table", "head": cells, "rows": []})
    elif tag == "-":
        if cur["blocks"] and cur["blocks"][-1]["t"] == "list": cur["blocks"][-1]["items"].append(rest)
        else: cur["blocks"].append({"t": "list", "items": [rest]})
    elif tag == "N": cur["blocks"].append({"t": "note", "text": rest})
    else: lerr.append(f"data/fiches.txt:{ln} tag inconnu {tag!r}")
if lerr:
    print("\n".join(lerr)); sys.exit(1)
from build_lesson_photos import apply as apply_lesson_photos
apply_lesson_photos(lessons)
json.dump({"version": out["version"], "lessons": lessons, "fiches": fiches}, open("public/lessons.json", "w", encoding="utf-8"), ensure_ascii=False)
print(f"OK -> public/lessons.json ({len(lessons)} cours, {len(fiches)} fiches)")

# Séries figées : chaque id doit exister, sinon la série retombe sur le calcul automatique
import os as _os
if _os.path.exists("public/series.json"):
    _fx = json.load(open("public/series.json", encoding="utf-8"))
    _ids = {q["id"] for q in qs}
    _bad = [i for lst in _fx["exam"] + _fx["mix"] + [s for t in _fx["theme"].values() for s in t] for i in lst if i not in _ids]
    if _bad:
        sys.exit(f"ERREUR series.json : {len(_bad)} ids inconnus (ex. {_bad[:5]}). Ne supprime pas de questions, ou régénère avec scripts/freeze_series.cjs")
    print(f"OK -> series.json vérifié ({len(_fx['exam'])} examens, {len(_fx['mix'])} séries de 40, {sum(len(t) for t in _fx['theme'].values())} séries de thème)")

# Images des leçons : une ligne par leçon dans images-lecons-a-generer.csv (prompt prêt à coller)
import csv as _csv, unicodedata as _ud, re as _re
def _slug(t):
    t = _ud.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    return _re.sub(r"[^a-z0-9]+", "-", t).strip("-")
_STYLE = ("Illustration pédagogique au format 16:9 (1280x720), style photo réaliste lumineux, "
          "en France (conduite à droite, plaques et panneaux français). "
          "Aucun texte lisible, aucune marque, aucun logo, aucune personne reconnaissable.")
with open("images-lecons-a-generer.csv", "w", encoding="utf-8", newline="") as _f:
    _w = _csv.writer(_f)
    _w.writerow(["fichier", "theme", "lecon", "prompt"])
    for _l in lessons:
        _scene = (_l.get("ex") or [_l.get("intro", "")])[0]
        _w.writerow([f"c{_l['cat']:02d}-{_slug(_l['sub'])}.webp", _l["cat"], _l["sub"],
                     f"{_STYLE} Thème : {_l['sub']}. Scène à montrer : {_scene} L'image doit illustrer la règle suivante sans l'écrire : {_l.get('sum', '')}"])
print(f"OK -> images-lecons-a-generer.csv ({len(lessons)} leçons)")
