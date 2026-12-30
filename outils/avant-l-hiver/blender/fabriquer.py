# Fabrique les modèles demandés : blender -b --python fabriquer.py -- foreuse fonderie ...  (sans nom : tous)
# Chaque modèle est une fonction de batiments.py, nature.py ou objets.py ; sortie dans modeles/.
import sys, os, importlib, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, batiments, nature, objets, variantes, semifutur, paliers, paliers56, nb3, nb4, nb5, nb6, ressources
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
TOUS = {}
for mod in (batiments, nature, objets, variantes, semifutur, paliers, paliers56, nb3, nb4, nb5, nb6, ressources):
    for nom, (f, opts) in mod.MODELES.items(): TOUS[nom] = (f, opts)
noms = argv or list(TOUS)
for nom in noms:
    t0 = time.time(); f, opts = TOUS[nom]
    lib.debut(); f(); lib.finir(nom, **opts)
    print('  (%s en %.0f s)' % (nom, time.time() - t0))
