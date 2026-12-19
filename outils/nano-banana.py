#!/usr/bin/env python3
"""Nano Banana (API Gemini de Google) : génère une image d'après une consigne et, au choix, des images de référence.
   python3 outils/nano-banana.py sortie.png "consigne" [référence.png ...] [--modele gemini-nano-banana-3]

   La clé n'est ni ici ni dans le dépôt : elle est enregistrée dans les réglages de l'environnement cloud (secret réseau
   pour generativelanguage.googleapis.com, en-tête x-goog-api-key, sans préfixe) et le proxy l'ajoute aux requêtes.
   Crédits prépayés sur le compte de l'utilisateur (quelques centimes par image) : ne générer que ce qui sert.
   Passe par curl (le proxy et son certificat sont déjà réglés pour lui).
   Modèles : gemini-nano-banana-3 (par défaut, choisi le 19/12), gemini-nano-banana-2.1, gemini-3-pro-image…
   Liste : curl -s https://generativelanguage.googleapis.com/v1beta/models | grep name"""
import sys, json, base64, subprocess, tempfile, os

args = sys.argv[1:]
modele = 'gemini-nano-banana-3'
if '--modele' in args:
    i = args.index('--modele'); modele = args[i + 1]; del args[i:i + 2]
if len(args) < 2: sys.exit(__doc__)
sortie, consigne, refs = args[0], args[1], args[2:]
parts = [{'inlineData': {'mimeType': 'image/jpeg' if r.lower().endswith(('.jpg', '.jpeg')) else 'image/png',
                         'data': base64.b64encode(open(r, 'rb').read()).decode()}} for r in refs]
parts.append({'text': consigne})
corps = {'contents': [{'parts': parts}], 'generationConfig': {'responseModalities': ['IMAGE']}}
with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f: json.dump(corps, f); req = f.name
try:
    rep = subprocess.run(['curl', '-sS', '-H', 'Content-Type: application/json', '-d', '@' + req,
                          'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent' % modele],
                         capture_output=True, text=True, check=True).stdout
finally:
    os.remove(req)
d = json.loads(rep)
if 'error' in d: sys.exit('ERREUR : ' + d['error'].get('message', str(d['error'])))
n = 0
for p in d['candidates'][0]['content']['parts']:
    if 'inlineData' in p:
        open(sortie, 'wb').write(base64.b64decode(p['inlineData']['data'])); n += 1
    elif 'text' in p: print(p['text'])
print('%s : %s' % (sortie, 'image enregistrée' if n else 'aucune image dans la réponse'))
