"""N'active que les photos de leçons revues et dont les octets sont inchangés."""
import hashlib, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]

def apply(lessons):
    ledger = ROOT / 'data/lesson-photos.json'
    rows = json.loads(ledger.read_text(encoding='utf-8')) if ledger.exists() else []
    indexed = {(l['cat'], l['sub']): l for l in lessons}
    manifest = []
    for row in rows:
        if row['reviewStatus'] != 'accepted':
            continue
        file = ROOT / 'public' / row['src']
        assert hashlib.sha256(file.read_bytes()).hexdigest() == row['sha256'], f"Photo de leçon modifiée : {row['src']}"
        assert (row['cat'], row['sub']) in indexed, f"Leçon absente : {row['sub']}"
        indexed[row['cat'], row['sub']]['photo'] = {'src': row['src'], 'alt': row['alt']}
        manifest.append(file.name)
    folder = ROOT / 'public/images/lessons'
    folder.mkdir(exist_ok=True, parents=True)
    (folder / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False), encoding='utf-8')
    print(f'{len(manifest)} photos de leçons vérifiées activées')
