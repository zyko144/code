"""Importe seulement les images inspectées ; conserve l'association au texte."""
import argparse, hashlib, json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('reviews', type=Path)
args = parser.parse_args()
ledger_file = ROOT / 'data/question-photos.json'
ledger = json.loads(ledger_file.read_text(encoding='utf-8')) if ledger_file.exists() else []
by_text = {r['question']: r for r in ledger}
questions = json.loads((ROOT / 'public/questions.json').read_text(encoding='utf-8'))['questions']
bank = {q['q']: q for q in questions}
for file in sorted(args.reviews.glob('*.json')):
    review = json.loads(file.read_text(encoding='utf-8-sig'))
    if review.get('review') != 'accepted':
        continue
    question = review['question']
    assert question in bank, f'Question supprimée ou modifiée : {question}'
    key = hashlib.sha256(question.encode('utf-8')).hexdigest()[:12]
    src = f"images/questions/{review['id']}-{key}.webp"
    target = ROOT / 'public' / src
    target.parent.mkdir(exist_ok=True, parents=True)
    with Image.open(review['path']) as image:
        image.convert('RGB').resize((1280, 720), Image.Resampling.LANCZOS).save(target, 'WEBP', quality=87, method=6)
    by_text[question] = {
        'question': question, 'src': src,
        'alt': review.get('alt', question.rstrip(' :')),
        'reviewStatus': 'accepted', 'reviewDate': '2026-12-07',
        'reviewNote': review.get('review_note', 'Scène, côtés de circulation, acteurs, signalisation et cohérence avec la question inspectés.'),
        'prompt': review.get('prompt', ''), 'generator': 'built-in image_gen',
        'sha256': hashlib.sha256(target.read_bytes()).hexdigest()
    }
ledger_file.write_text(json.dumps(list(by_text.values()), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'{len(by_text)} photos individuelles vérifiées importées')
