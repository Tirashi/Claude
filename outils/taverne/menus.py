# Assemble la maquette des menus : python3 menus.py <m.json des icônes> <fond matin> <fond soir> <police woff2> <sortie>
import base64, json, os, sys
j, m, s, p, o = sys.argv[1:]; b = lambda f, t: f'data:{t};base64,' + base64.b64encode(open(f, 'rb').read()).decode()
h = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menus-gabarit.html')).read()
h = h.replace('@POLICE@', b(p, 'font/woff2')).replace('"@ICONES@"', json.dumps(json.load(open(j))['ic'])).replace('"@FONDS@"', json.dumps({'matin': b(m, 'image/jpeg'), 'soir': b(s, 'image/jpeg')})); open(o, 'w').write(h); print(len(h) // 1024, 'Ko')
