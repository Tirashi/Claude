"""Banc d'écoute de l'usine 3D : python3 -I outils/usine-sons/fabriquer.py <dossier des packs décompressés> maquettes/usine-3d-sons.html [maquettes/usine-3d/sons-donnees.js]
Les packs (tous CC0, liens dans credits/index.html) : Interface Sounds et Sci-Fi Sounds de Kenney, « 100 CC0 metal and wood SFX » et
« 30 CC0 SFX loops » de rubberduck, sons de vapeur de bart, moteur de bateau de Spring Spring. Chaque son est mis en mono, coupé,
remis au même niveau que les autres, puis encodé en MP3."""
import sys,os,glob,subprocess,base64,json
import numpy as np
src,out=sys.argv[1:3];jeu=sys.argv[3] if len(sys.argv)>3 else None;ici=os.path.dirname(os.path.abspath(__file__));SR=32000
# nom -> (morceau du nom de fichier, début, durée max, fondu de fin)
B=(0,None,.02)
SONS={n:(n,)+B for n in """select_001 click_002 tick_004 switch_006 back_002 drop_004 drop_002 wood_hit_05 switch_007 wood_close_02 drop_001 tick_002 click_004
wood_hit_07 metal_sheet_05 hammer_01 impactMetal_004 metal_close_01 metal_hit_03 metal_falling_02 wood_falling_04 impactMetal_000 metal_sheet_03 minimize_006 error_004 error_005 error_006
error_008 minimize_008 maximize_006 forceField_002 question_003 question_001 confirmation_004 maximize_009 confirmation_002 confirmation_001 alarm_02""".split()}
SONS.update({'vapeur_2':('Marker #2',0,1.4,.3),'vapeur_4':('Marker #4',0,1.4,.3),'sifflet_1':('steam_whistle',0,2.3,.3),'sifflet_2':('steamwhistle_0',0,2.1,.3),
 'fusee_1':('thrusterFire_001',0,4.8,2.5),'fusee_2':('thrusterFire_000',0,4.8,2.5),'fusee_3':('spaceEngineLarge_000',0,4.8,2.5),
 'b_generateur':('generator_loop',2,8,0),'b_machine8':('machine_08',0,None,0),'b_machine11':('machine_11',0,None,0),'b_vapeur':('steamboat_engine',0,None,0),'b_grave':('spaceEngineLow_004',0,None,0)})
tous=[f for f in glob.glob(src+'/**/*.*',recursive=True) if f.lower().endswith(('.ogg','.wav','.flac','.mp3'))]
D={}
for n,(m,deb,dur,fin) in SONS.items():
    f=[x for x in tous if os.path.splitext(os.path.basename(x))[0]==m] or [x for x in tous if m in os.path.basename(x)];assert len(f)==1,(n,f)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f[0],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype=np.float32).copy()
    x=x[int(deb*SR):];x=x[:int(dur*SR)] if dur else x
    if not n.startswith('b_'):
        k=np.nonzero(np.abs(x)>np.abs(x).max()*.01)[0];x=x[k[0]:k[-1]+1];q=min(len(x),int(max(fin,.01)*SR));x[-q:]*=np.linspace(1,0,q)
    w=int(.05*SR);r=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same').max() if len(x)>w else (x**2).sum()/w);x*=min((.07 if n.startswith('b_') else .16)/r,.92/np.abs(x).max())
    D[n]=base64.b64encode(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','80k','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout).decode()
s=open(ici+'/source.html',encoding='utf8').read().replace('/*SONS*/{}',json.dumps(D)).replace('vue.jpg','data:image/jpeg;base64,'+base64.b64encode(open(ici+'/vue.jpg','rb').read()).decode())
open(out,'w',encoding='utf8').write(s);print(len(D),'sons',len(s)//1024,'Ko')
if jeu:   # les sons choisis pour le jeu (maquettes/usine-3d/sons-donnees.js)
    q={k:D[k] for k in ('click_002','click_004','error_006','question_003','confirmation_002','fusee_1','b_machine11')}
    t='// fabriqué par outils/usine-sons/fabriquer.py : les enregistrements choisis, en MP3 (CC0, voir credits/)\nwindow.SONS11='+json.dumps(q)+';\n';open(jeu,'w',encoding='utf8').write(t);print('jeu',len(t)//1024,'Ko')
