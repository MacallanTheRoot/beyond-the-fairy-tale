"""Analyse tests/ai-sync.cjs captures: python3 -I tests/ai-sync-analyse.py <outdir>
For each captured paint: rig clock (from the 8x8 patch) and the best-matching WebP frame (composited over the
real background). Reports, per run, the lag between when a key frame is painted and when the rig reached its
authored start time. Positive lag = wolf behind the house timeline."""
import json,sys,struct,os
from PIL import Image
d=sys.argv[1];M=json.load(open(os.path.join(d,'meta.json')))
A=os.path.join(os.path.dirname(__file__),'..','assets','ai')
def frames(f):
    im=Image.open(os.path.join(A,f));o=[]
    for i in range(getattr(im,'n_frames',1)):im.seek(i);o.append(im.convert('RGBA').copy())
    b=open(os.path.join(A,f),'rb').read();i=12;du=[]
    while i<len(b):
        t=b[i:i+4];n=struct.unpack('<I',b[i+4:i+8])[0]
        if t==b'ANMF':du.append(int.from_bytes(b[i+8+12:i+8+15],'little'))
        i+=8+n+(n&1)
    st=[];t=0
    for x in du:st.append(t);t+=x
    return o,st or [0]
KEY={1:('inhale',8),9:('huff',8),20:('inhale 2',8),28:('puff',8),36:('reaction',8)}
report={'url':M['url'],'net':M['net'],'cpu':M['cpu'],'loadMs':M['loadMs'],'errors':M['errs'],'runs':[]}
for run in M['info']:
    clip='wolf-house-stands.webp' if run['mat']=='bricks' else 'wolf-house-falls.webp'
    fr,st=frames(clip);ends=[frames(x)[0][0] for x in ('wolf-victory-end.webp','wolf-exhausted-end.webp','wolf-master.webp')]
    bg=Image.open(os.path.join(d,run['id']+'-bg.png')).convert('RGBA');r=run['rect']
    if r['w']<2 or r['h']<2:
        report['runs'].append({'run':run['id'],'outcomeMs':run['outcomeMs'],'note':'Studio wolf not displayed (Classic fallback active)'});continue
    box=(int(r['x']),int(r['y']),int(r['x']+r['w']),int(r['y']+r['h']));S=(24,24)
    base=bg.crop(box)
    def comp(f):x=base.copy();x.alpha_composite(f.resize(base.size));return x.convert('RGB').resize(S)
    refs=[comp(f) for f in fr]+[comp(e) for e in ends]
    def dist(a,b):return sum((p-q)**2 for pa,pb in zip(a.get_flattened_data(),b.get_flattened_data()) for p,q in zip(pa,pb))
    shots=[]
    for m in [x for x in M['frames'] if x['run']==run['id']]:
        im=Image.open(os.path.join(d,m['file'])).convert('RGB');c=im.getpixel((2,2))
        clock=None if c[2]!=77 else c[0]*256+c[1]
        cr=im.crop(box).resize(S);ds=[dist(cr,x) for x in refs];k=min(range(len(ds)),key=ds.__getitem__)
        shots.append((clock,k))
    keys={}
    for k,(name,span) in KEY.items():
        hit=next(((c,f) for c,f in shots if c is not None and k<=f<k+span),None)
        keys[name]={'frame':k,'authoredMs':st[k],'rigClockWhenPaintedMs':hit[0] if hit else None,'lagMs':(hit[0]-st[k]) if hit else None}
    # frames painted while the rig clock ran
    running=[(c,f) for c,f in shots if c is not None and c<4300]
    seq=[f for c,f in running]
    endk=[f for c,f in shots][-1] if shots else None
    report['runs'].append({'run':run['id'],'outcomeMs':run['outcomeMs'],'paints':len(shots),'paintsWhileRigRan':len(running),
        'distinctClipFramesSeen':len(set(f for f in seq if f<len(fr))),'clipFrames':len(fr),'keys':keys,
        'finalPainted':('clip frame %d'%endk) if endk is not None and endk<len(fr) else ['victory-end','exhausted-end','master'][endk-len(fr)] if endk is not None else None})
json.dump(report,open(os.path.join(d,'report.json'),'w'),indent=1)
print('load',M['loadMs'],'ms; errors',M['errs'])
for r in report['runs']:
    if 'note' in r:print(f"{r['run']:12} outcome {r['outcomeMs']:5}ms  {r['note']}");continue
    print(f"{r['run']:12} outcome {r['outcomeMs']:5}ms paints {r['paintsWhileRigRan']:3} clip-frames-seen {r['distinctClipFramesSeen']:2}/{r['clipFrames']} final {r['finalPainted']:14} | "+'  '.join(f"{n}:{v['lagMs'] if v['lagMs'] is not None else 'NOT SEEN'}" for n,v in r['keys'].items()))
