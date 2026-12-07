#!/usr/bin/env python3
"""Relie chaque question sans visuel à une illustration locale, sans toucher la banque."""
import json, hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / 'scripts/illustrations.json').read_text(encoding='utf-8'))
ASSETS = {slug: {'src': f'images/scenes/{slug}.webp', 'alt': alt}
          for slug, alt, _, _ in CATALOG}

# Association explicite : aucune image choisie au hasard ni lien distant.
GROUPS = {
    'documents': ['Documents obligatoires', 'Réglementation administrative'],
    'insurance': ['Assurance automobile'],
    'inspection': ['Contrôle technique'],
    'licence': ['Permis de conduire', 'Perte de points'],
    'learner': ['Jeune conducteur'],
    'penalty': ['Infractions', 'Sanctions'],
    'steering': ['Responsabilité du conducteur', 'Direction'],
    'alcohol': ['Alcool au volant'],
    'drugs': ['Stupéfiants'],
    'rest': ['Fatigue', 'Somnolence'],
    'medicine': ['Médicaments'],
    'vision': ['Vision'],
    'field': ['Champ visuel'],
    'reaction': ['Temps de réaction'],
    'phone': ['Attention', 'Comportements dangereux'],
    'calm': ['Concentration', 'Émotions et conduite'],
    'town': ['Routes en agglomération', 'Circulation en agglomération'],
    'country': ['Routes hors agglomération', 'Dépassements', 'Vitesses réglementaires'],
    'motorway': ['Autoroutes', 'Routes à chaussées séparées', 'Circulation sur autoroute'],
    'curve': ['Virages'],
    'mountain': ['Pentes', 'Croisements', 'Stationnement en pente'],
    'rain': ['Conditions météorologiques', 'Pluie', 'Chaussées glissantes'],
    'snow': ['Neige'],
    'fog': ['Brouillard'],
    'works': ['Travaux'],
    'night': ['Visibilité'],
    'railway': ['Zones dangereuses'],
    'pedestrian': ['Piétons', 'Usagers vulnérables'],
    'children': ['Enfants'],
    'bicycle': ['Cyclistes'],
    'motorcycle': ['Motocyclistes'],
    'scooter': ['Trottinettes'],
    'elderly': ['Personnes âgées'],
    'accessibility': ['Personnes à mobilité réduite'],
    'emergency': ['Véhicules prioritaires'],
    'bus': ['Transports en commun', 'Voies réservées'],
    'tractor': ['Véhicules agricoles'],
    'truck': ['Véhicules de livraison'],
    'intersection': ['Signalisation', 'Priorités', 'Cédez-le-passage', 'Priorité à droite', 'Stop', 'Intersections', 'Marquages au sol', 'Feux tricolores'],
    'distance': ['Distances de sécurité'],
    'parking': ['Arrêt', 'Stationnement', 'Stationnement interdit'],
    'door': ['Ouverture des portières', 'Protection des passagers'],
    'blindspot': ['Vérification des angles morts'],
    'lock': ['Sécurisation du véhicule', 'Précautions avant de quitter son véhicule'],
    'tyre': ['Pneumatiques'],
    'pressure': ['Pression des pneus'],
    'brake': ['Freinage', 'ABS', 'Aides au freinage'],
    'lights': ['Éclairage'],
    'dashboard': ['Voyants du tableau de bord'],
    'oil': ['Niveaux des liquides'],
    'maintenance': ['Entretien', 'Équipements mécaniques'],
    'suspension': ['Amortisseurs'],
    'battery': ['Batterie'],
    'seatbelt': ['Ceinture de sécurité'],
    'airbag': ['Airbags'],
    'headrest': ['Appuie-têtes'],
    'childseat': ['Sièges enfants'],
    'assist': ['ESP', 'Aides à la conduite'],
    'vest': ['Gilet de sécurité'],
    'triangle': ['Triangle de présignalisation'],
    'helmet': ['Équipements de protection'],
    'eco': ['Écoconduite', 'Conduite économique', 'Réduction de la consommation'],
    'fuel': ['Consommation'],
    'pollution': ['Pollution', 'Émissions polluantes'],
    'electric': ['Véhicules électriques'],
    'recycle': ['Entretien écologique'],
    'carpool': ['Comportement responsable'],
    'accident': ['Accident de la route', 'Protéger', 'Sécurisation d’un accident', "Sécurisation d'un accident"],
    'call': ['Alerter', "Numéros d'urgence"],
    'firstaid': ['Secourir', "Position d'attente", 'Gestes à éviter', 'Comportement face aux victimes'],
    'training': ['Victime inconsciente'],
    'dressing': ['Hémorragies'],
}
BY_SUB = {sub: slug for slug, subs in GROUPS.items() for sub in subs}
OVERRIDES = json.loads((ROOT / 'scripts/illustration-overrides.json').read_text(encoding='utf-8'))
PHOTO_LEDGER = ROOT / 'data/question-photos.json'
PHOTOS = {}
if PHOTO_LEDGER.exists():
    for photo in json.loads(PHOTO_LEDGER.read_text(encoding='utf-8')):
        if photo['reviewStatus'] != 'accepted':
            continue
        file = ROOT / 'public' / photo['src']
        if hashlib.sha256(file.read_bytes()).hexdigest() != photo['sha256']:
            raise ValueError(f"Photo modifiée sans revue : {photo['src']}")
        PHOTOS[photo['question']] = {k: photo[k] for k in ['src', 'alt']}
        PHOTOS[photo['question']]['kind'] = 'question-photo'

def illustration_for(question):
    """L'enonce reste stable meme si une insertion decale tous les identifiants."""
    if question['q'] in PHOTOS:
        return dict(PHOTOS[question['q']])
    if question.get('img'):
        return None
    override = OVERRIDES.get(question['q'], {})
    if override.get('svg'):
        return {'svg': override['svg'], 'alt': question['sub']}
    slug = override.get('scene', BY_SUB.get(question['sub']))
    if not slug:
        raise ValueError(f"Illustration a creer : {question['id']} / {question['sub']}")
    return dict(ASSETS[slug])

def build():
    questions = json.loads((ROOT / 'public/questions.json').read_text(encoding='utf-8'))['questions']
    result = {}
    for q in questions:
        asset = illustration_for(q)
        if asset:
            result[q['id']] = dict(asset, question=q['q'])
    count = len(result)
    # Ces index permettent aussi d'illustrer une question ajoutee directement
    # dans questions.json avant la prochaine reconstruction du manifeste.
    result['$bySub'] = {sub: dict(ASSETS[slug]) for sub, slug in BY_SUB.items()}
    result['$byText'] = {q['q']: illustration_for(q) for q in questions
                        if q['q'] in PHOTOS or (q['q'] in OVERRIDES and not q.get('img'))}
    target = ROOT / 'public/images/illustrations.json'
    target.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{count} illustrations associees, {len(questions)} questions couvertes avec les SVG existants.')
    return result

if __name__ == '__main__':
    build()
