"""Build the homepage (hero) atlases from the original character art in characters-ai/.

Run: python3 -I tools/make_hero_atlases.py

Every cell is the same 512x512 frame as the homepage master drawing (assets/ai/<x>-master.webp) scaled to CELL px,
so a cell can replace the master <img> in the same box with no shift. The pig sheets face right; they are mirrored so
the pigs face the wolf on the homepage. No pose is stretched, rotated or redrawn: each cell is an original frame, scaled uniformly and moved.

  wolf (hero-wolf-atlas.webp, 320 px cells, 4 x 2):
    0-4  breathing loop (Mischievous Wolf Breathing Animation.gif frames 0,1,2,4,5)
    5    wink, used as the blink (breathing frame 3)
    6    raised brow, sly look (Animated Big Bad Wolf Celebration.gif frame 2)
    7    forward lean with a sly grin (Mischievous Wolf Blow Animation.gif frame 1)
  pigs (hero-pig1/2/3-atlas.webp, 256 px cells, one row): only the sprite-sheet poses the scene uses (POSES below);
    sheet cells are numbered 0-7, left to right, top row first.

Alignment: the wolf clips are registered animations, so one transform per clip (from its standing frame) keeps the
motion inside the clip. The pig poses are independent drawings, so each is anchored by its own feet.
"""
from PIL import Image, ImageSequence

SRC = 'characters-ai/'
OUT = 'assets/ai/'


def frames(path):
    return [f.convert('RGBA').copy() for f in ImageSequence.Iterator(Image.open(path))]


def feet(im):
    """Bottom y and horizontal centre of the lowest 6% of the drawing (the feet)."""
    box = im.getbbox()
    h = box[3] - box[1]
    band = im.crop((0, box[3] - max(4, int(h * .06)), im.width, box[3])).getbbox()
    return box[3], (band[0] + band[2]) / 2, h


def place(src, scale, dx, dy, size=512):
    """Uniform scale, then move; returns a size x size frame."""
    out = Image.new('RGBA', (size, size))
    s = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
    out.paste(s, (round(dx), round(dy)), s)
    return out


def fit_to(master, ref, frames_, mirror=False):
    """One transform taking `ref` onto the master's feet line, height and feet centre; applied to every frame."""
    mb, mx, mh = feet(master)
    if mirror:
        ref = ref.transpose(Image.FLIP_LEFT_RIGHT)
    rb, rx, rh = feet(ref)
    k = mh / rh
    out = []
    for f in frames_:
        if mirror:
            f = f.transpose(Image.FLIP_LEFT_RIGHT)
        out.append(place(f, k, mx - rx * k, mb - rb * k))
    return out


def sheet(path, cols=4, rows=2):
    im = Image.open(path).convert('RGBA')
    w, h = im.width / cols, im.height / rows
    return [im.crop((round(c * w), round(r * h), round((c + 1) * w), round((r + 1) * h))) for r in range(rows) for c in range(cols)]


def save(cells, name, cell, cols=4):
    rows = (len(cells) + cols - 1) // cols
    atlas = Image.new('RGBA', (cols * cell, rows * cell))
    for i, c in enumerate(cells):
        atlas.alpha_composite(c.resize((cell, cell), Image.LANCZOS), ((i % cols) * cell, (i // cols) * cell))
    atlas.save(OUT + name, 'WEBP', quality=78, method=6)
    print(name, atlas.size)


# Wolf
master = Image.open(OUT + 'wolf-master.webp').convert('RGBA')
breath = frames(SRC + 'wolf/Mischievous Wolf Breathing Animation.gif')
celeb = frames(SRC + 'wolf/Animated Big Bad Wolf Celebration.gif')
blow = frames(SRC + 'wolf/Mischievous Wolf Blow Animation.gif')
b = fit_to(master, breath[0], breath)
c = fit_to(master, celeb[0], [celeb[2]])
# The blow clip's standing frame 0 calibrates its lean frame; blow frames are 443 px, so scale up to 512 first.
blow512 = [f.resize((512, 512), Image.LANCZOS) for f in blow]
l = fit_to(master, blow512[0], [blow512[1]])
save([b[0], b[1], b[2], b[4], b[5], b[3], c[0], l[0]], 'hero-wolf-atlas.webp', 320)

# Atlas cell -> sheet cell. pig1: rest, wave, cheer, hands on hips.
# pig2: rest, worried hand-to-chin, pointing, curious lean. pig3: rest, thinking hand-to-chin, confident hands on hips.
POSES = {1: [0, 1, 3, 6], 2: [0, 1, 2, 5], 3: [0, 1, 7]}

# Pigs: anchor each pose by its own feet, at the scale that matches the rest pose (frame 0) to the master's height.
for n, (folder, sheet_file, master_file) in enumerate([
        ('pig-1', 'Cheerful Pig Building Action Sprite Sheet.png', 'straw-master.webp'),
        ('pig-2', 'Pig 2’s Stick-Building Adventure.png', 'sticks-master.webp'),
        ('pig-3', 'Pig Brick-Building Animation Sequence.png', 'bricks-master.webp')], 1):
    m = Image.open(OUT + master_file).convert('RGBA')
    poses = [p.transpose(Image.FLIP_LEFT_RIGHT) for p in sheet(f'{SRC}{folder}/{sheet_file}')]
    mb, mx, mh = feet(m)
    k = mh / feet(poses[0])[2]
    cells = []
    for p in poses:
        pb, px, _ = feet(p)
        cells.append(place(p, k, mx - px * k, mb - pb * k))
    save([cells[i] for i in POSES[n]], f'hero-pig{n}-atlas.webp', 256, cols=len(POSES[n]))
