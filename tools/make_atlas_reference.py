from PIL import Image
from pathlib import Path
import math,json
root=Path('/mnt/data/tlp_v5/assets/ai')
manifest={}
for name,cols in [('wolf-house-falls',7),('wolf-house-stands',8),('straw-building',4),('sticks-building',4),('bricks-building',4)]:
    im=Image.open(root/(name+'.webp'))
    N=im.n_frames
    unit=256
    rows=math.ceil(N/cols)
    atlas=Image.new('RGBA',(unit*cols,unit*rows),(0,0,0,0))
    for k in range(N):
        im.seek(k)
        frame=im.convert('RGBA').resize((unit,unit),Image.Resampling.LANCZOS)
        atlas.alpha_composite(frame,((k%cols)*unit,(k//cols)*unit))
    out=root/(name+'-atlas.webp')
    atlas.save(out,format='WEBP',quality=84,method=5)
    manifest[name]={'file':out.name,'columns':cols,'rows':rows,'count':N,'size':unit}
    print(name,round(out.stat().st_size/1024),'KiB')
(root/'atlas-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
