"""Convertit les seules illustrations de cours acceptées après inspection."""
import argparse, hashlib, json
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('reviews', type=Path)
args = parser.parse_args()
ledger_file = ROOT / 'data/lesson-photos.json'
rows = json.loads(ledger_file.read_text(encoding='utf-8')) if ledger_file.exists() else []
indexed = {(r['cat'], r['sub']): r for r in rows}
lessons = json.loads((ROOT / 'public/lessons.json').read_text(encoding='utf-8'))['lessons']
known = {(l['cat'], l['sub']) for l in lessons}
for path in sorted(args.reviews.glob('*.json')):
    review = json.loads(path.read_text(encoding='utf-8-sig'))
    if review.get('review') != 'accepted':
        continue
    key = review['theme'], review['lesson']
    assert key in known, f'Leçon inconnue : {key}'
    src = 'images/lessons/' + review['filename']
    target = ROOT / 'public' / src
    target.parent.mkdir(exist_ok=True, parents=True)
    with Image.open(review['path']) as image:
        image.convert('RGB').resize((1280,720), Image.Resampling.LANCZOS).save(target,'WEBP',quality=87,method=6)
    indexed[key] = {'cat':key[0], 'sub':key[1], 'src':src, 'alt':review.get('alt',key[1]),
                    'reviewStatus':'accepted', 'reviewDate':'2026-12-07', 'prompt':review['prompt'],
                    'reviewNote':review.get('review_note','Sujet, signalisation et cohérence pédagogique inspectés.'),
                    'generator':'built-in image_gen', 'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}
ledger_file.write_text(json.dumps(list(indexed.values()),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'{len(indexed)} illustrations de leçons importées')
