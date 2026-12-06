"""Compile les panneaux locaux ; aucune dépendance réseau au build."""
import hashlib, html, json, re
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DIR = ROOT / 'public/images/signs'

def build():
    sources = json.loads((DIR / 'sources.json').read_text(encoding='utf-8'))
    assets = {}
    for key, source in sources.items():
        assert source['reviewStatus'] == 'visually-reviewed', f'Panneau non revu : {key}'
        raw = (DIR / (key + '.svg')).read_bytes()
        assert hashlib.sha256(raw).hexdigest() == source['sha256'], f'Panneau modifié sans révision : {key}'
        svg = raw.decode('utf-8')
        svg = svg[svg.index('<svg'):]
        tree = ET.fromstring(svg)
        if 'viewBox' not in tree.attrib:
            width, height = tree.attrib['width'], tree.attrib['height']
            assert re.fullmatch(r'[0-9.]+', width) and re.fullmatch(r'[0-9.]+', height), key
            svg = svg.replace('<svg', f'<svg viewBox="0 0 {width} {height}"', 1)
        for el in tree.iter():
            assert el.tag.split('}')[-1] not in ('script', 'foreignObject'), key
            for name, value in el.attrib.items():
                assert not name.lower().startswith('on'), key
                if name.split('}')[-1] == 'href':
                    assert value.startswith(('#', 'data:image/')), (key, value)
        # Chaque occurrence intégrée reçoit un préfixe pour ses références internes.
        ids = re.findall(r'\bid="([^"]+)"', svg)
        for old in sorted(ids, key=len, reverse=True):
            svg = svg.replace('id="' + old + '"', 'id="sign_' + key + '_' + old + '"')
            svg = svg.replace('#' + old + ')', '#sign_' + key + '_' + old + ')')
            svg = svg.replace('href="#' + old + '"', 'href="#sign_' + key + '_' + old + '"')
        assets[key] = svg
    (DIR / 'manifest.json').write_text(json.dumps(list(assets)), encoding='utf-8')
    (ROOT / 'public/sign-assets.js').write_text('/* Généré par scripts/build_signs.py ; licences : images/signs/sources.json */\nwindow.ROAD_SIGN_SVGS = ' + json.dumps(assets, ensure_ascii=False) + ';\n', encoding='utf-8')
    credits = '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sources des panneaux — CodeRoute</title><style>body{max-width:900px;margin:2em auto;padding:1em;font:16px/1.6 sans-serif}li{margin:1em 0}</style><h1>Sources et licences des panneaux</h1><p>Les fichiers SVG téléchargés de Wikimedia sont conservés sans modification. Leur intégration ajuste le cadrage et préfixe les identifiants internes. Les autres reproductions proviennent des planches réglementaires IISR ; un détourage SVG retire uniquement leur fond extérieur. EB20 et AB7 sont des tracés vectoriels originaux.</p><ul>'
    for key, source in sources.items():
        esc = html.escape
        credits += f'<li><strong>{esc(key)} — {esc(source["code"])}</strong> : {esc(source["author"])}. <a href="{esc(source["source"], quote=True)}">Source</a> · <a href="{esc(source["licenseUrl"], quote=True)}">{esc(source["license"])}</a>. <a href="{esc(source["reference"], quote=True)}">Référence IISR</a>.</li>'
    (DIR / 'credits.html').write_text(credits + '</ul><p><a href="../../index.html#mentions">Retour à l’application</a></p></html>', encoding='utf-8')
    print(f'OK -> {len(assets)} panneaux locaux, empreintes et SVG contrôlés')

if __name__ == '__main__':
    build()
