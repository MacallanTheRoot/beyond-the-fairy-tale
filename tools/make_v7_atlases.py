"""Rebuild the V7 wolf atlases (walk, run, anger) from the original GIFs in characters-ai/wolf.
Run from the project root: python3 -I tools/make_v7_atlases.py
Each clip is scaled about bottom-centre to the shared character height (0.941 of the cell) and its median feet line is moved
to 0.949, matching the existing atlases, then laid out as one row of 256x256 cells (WebP q84). Frame timings are printed for
the `manifest` in index.html. The source GIFs are never modified."""
from PIL import Image
import statistics as st,json,os
SRC='characters-ai/wolf/';CELL=256;TARGET_FEET=.949;TARGET_H=.941
CLIPS={'wolf-walk':'Animated Wolf Walking Cycle.gif','wolf-run':'Panicked Wolf Running Animation.gif','wolf-anger':'Animated Wolf Anger Escalation.gif'}
man={}
for name,fn in CLIPS.items():
    im=Image.open(SRC+fn);fr=[];du=[]
    for i in range(im.n_frames):im.seek(i);fr.append(im.convert('RGBA').copy());du.append(im.info.get('duration',100))
    W,H=fr[0].size
    bb=[f.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox() for f in fr]
    feet=st.median(b[3]/H for b in bb)
    s=1.0 if name=='wolf-run' else TARGET_H/max((b[3]-b[1])/H for b in bb[:3])  # the run has no upright frame: keep canvas scale
    cells=[]
    for f in fr:
        big=f.resize((round(W*s),round(H*s)),Image.LANCZOS);cell=Image.new('RGBA',(W,H),(0,0,0,0))
        x=(W-big.size[0])//2;y=H-big.size[1]+round((TARGET_FEET-(1-(1-feet)*s))*H)
        cell.paste(big,(x,y),big);cells.append(cell.resize((CELL,CELL),Image.LANCZOS))
    atlas=Image.new('RGBA',(CELL*len(cells),CELL),(0,0,0,0))
    for k,c in enumerate(cells):atlas.alpha_composite(c,(k*CELL,0))
    out=f'assets/ai/{name}-atlas.webp';atlas.save(out,'WEBP',quality=84,method=6)
    starts=[];t=0
    for d in du:starts.append(t);t+=d
    man[name]={'cols':len(cells),'count':len(cells),'duration':t,'starts':starts}
    print(f'{out}: {len(cells)} frames, {t} ms, scale {s:.3f}, {os.path.getsize(out)//1024} kB')
print(json.dumps(man))
