# Fabrique maquettes/usine-3d/kaykit11.js : les marchandises de l'usine 3D tirées des modèles « Resource Bits » de KayKit (Kay Lousberg, CC0).
#   python3 -I outils/usine-kaykit/fabriquer.py <dossier des .gltf de Resource Bits, avec resource_bits_texture.png> <sortie.js>
# Une marchandise = plusieurs modèles assemblés, sans leurs faces du dessous, mis à la taille d'un tapis ; la couleur est lue
# dans la texture et portée par les sommets (une seule matière, dessin par instances). Sortie : int16 x3 + uint8 x3, en base64.
import json,base64,struct,sys,math,os
from PIL import Image
src,out=sys.argv[1],sys.argv[2];tex=Image.open(src+'/resource_bits_texture.png').convert('RGB');W,H=tex.size
CT={5121:'B',5123:'H',5125:'I',5126:'f'};NC={'SCALAR':1,'VEC2':2,'VEC3':3}
def modele(nom):
    g=json.load(open(f'{src}/{nom}.gltf'));b=[base64.b64decode(q['uri'].split(',')[1]) if q['uri'].startswith('data:') else open(src+'/'+os.path.basename(q['uri']),'rb').read() for q in g['buffers']]
    def lire(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n=NC[a['type']];c=CT[a['componentType']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',n*struct.calcsize(c))
        return [struct.unpack_from('<'+c*n,b[v['buffer']],o+k*s) for k in range(a['count'])]
    T=[]
    for m in g['meshes']:
        for p in m['primitives']:
            P,U,I=lire(p['attributes']['POSITION']),lire(p['attributes']['TEXCOORD_0']),[i[0] for i in lire(p['indices'])]
            for k in range(0,len(I),3):T.append([(P[i],tex.getpixel((min(W-1,max(0,int(U[i][0]%1*W))),min(H-1,max(0,int(U[i][1]%1*H)))))) for i in I[k:k+3]])
    lo=[min(v[0][i] for t in T for v in t) for i in range(3)];hi=[max(v[0][i] for t in T for v in t) for i in range(3)];c=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]
    return [[(tuple(v[0][i]-c[i] for i in range(3)),v[1]) for v in t] for t in T]
def teinte(c,t):   # garde le relief clair / sombre de la texture, change la couleur
    if not t:return c
    l=(c[0]*.3+c[1]*.59+c[2]*.11)/t[3];return tuple(max(0,min(255,int(q*l))) for q in t[:3])
# (modèle, x, y, z, tour en degrés, à plat, teinte)
def tas(n,t=None):return [(n+'_Nugget_Large',0,0,-.05,0,0,t),(n+'_Nugget_Medium',.27,0,.14,70,0,t),(n+'_Nugget_Medium',-.24,0,.2,200,0,t)]
def barres(n):return [(n+'_Bar',-.22,0,0,0,0,None),(n+'_Bar',.22,0,0,0,0,None),(n+'_Bar',0,.25,0,0,0,None)]
VIOLET=(158,132,232,165);BLEU=(96,146,214,205);CLAIR=(226,218,200,175)
LOTS={'fer':(.44,tas('Iron',(150,84,58,120))),'cuivre':(.44,tas('Copper')),'charbon':(.44,tas('Iron',(98,99,116,120))),'calcaire':(.44,tas('Silver',(236,228,206,205))),
 'lingot':(.46,barres('Iron')),'lcuivre':(.46,barres('Copper')),'acier':(.48,[('Silver_Bar',-.22,0,0,0,0,BLEU),('Silver_Bar',.22,0,0,0,0,BLEU),('Silver_Bar',0,.25,0,90,0,BLEU)]),
 'beton':(.42,[('Stone_Brick',-.24,0,0,0,0,CLAIR),('Stone_Brick',.24,0,0,0,0,CLAIR),('Stone_Brick',0,.3,0,90,0,CLAIR)]),
 'engrenage':(.45,[('Parts_Cog',0,0,0,0,1,(238,172,62,125))]),'silicium':(.44,[('Gem_Medium',0,0,0,20,0,VIOLET),('Gem_Small',.26,0,.12,80,0,VIOLET),('Gem_Small',-.24,0,.14,-50,0,VIOLET)])}
POSE="""// remplace les modèles de ces marchandises ; appelé par prepareItems, avant les vignettes
function poseKaykit(){for(const t in KAYKIT){const b=Uint8Array.from(atob(KAYKIT[t]),c=>c.charCodeAt(0)),n=b.length/9,q=new Int16Array(b.buffer,0,n*3),P=new Float32Array(n*3),C=new Float32Array(n*3),k=new THREE.Color();
  for(let i=0;i<n;i++){for(let j=0;j<3;j++)P[i*3+j]=q[i*3+j]/1e4-(j==1?.1:0);k.setRGB(b[n*6+i*3]/255,b[n*6+i*3+1]/255,b[n*6+i*3+2]/255).convertSRGBToLinear();C[i*3]=k.r;C[i*3+1]=k.g;C[i*3+2]=k.b;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();GEO.II[t]=[g,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.75,flatShading:true})];}}
"""
S={}
for nom,(taille,L) in LOTS.items():
    V=[]
    for m,x,y,z,a,plat,t in L:
        T=modele(m);c,s=math.cos(math.radians(a)),math.sin(math.radians(a))
        for tri in T:
            q=[]
            for (px,py,pz),col in tri:
                if plat:py,pz=(pz+.075)*.55,-(py-.2)   # à plat, et plus mince pour se lire de haut
                q.append(((px*c+pz*s+x,py+y,-px*s+pz*c+z),teinte(col,t)))
            u=[q[1][0][i]-q[0][0][i] for i in range(3)];w=[q[2][0][i]-q[0][0][i] for i in range(3)];n=(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]);l=math.sqrt(sum(k*k for k in n)) or 1
            if n[1]/l<-.6:continue   # le dessous ne se voit jamais
            V+=q
    lo=[min(v[0][i] for v in V) for i in range(3)];hi=[max(v[0][i] for v in V) for i in range(3)];e=taille/max(hi[0]-lo[0],hi[2]-lo[2]);c=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]
    P=[int(round((v[0][i]-c[i])*e*1e4)) for v in V for i in range(3)];C=[k for v in V for k in v[1]]
    S[nom]=base64.b64encode(struct.pack('<%dh'%len(P),*P)+bytes(C)).decode();print(nom,len(V)//3,'triangles, haut de',round((hi[1]-lo[1])*e,2))
open(out,'w').write("// Fabriqué par outils/usine-kaykit/fabriquer.py : marchandises d'après « Resource Bits » de KayKit (Kay Lousberg, CC0). Ne pas modifier à la main.\nconst KAYKIT="+json.dumps(S)+";\n"+POSE);print(os.path.getsize(out)//1024,'Ko')
