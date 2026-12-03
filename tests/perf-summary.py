"""Summarise tests/perf/<dir>/*.json (from tests/perf.cjs) as Markdown tables: median of the repetitions.
python3 -I tests/perf-summary.py tests/perf/v7-homepage
"""
import json, glob, os, re, statistics as st, sys

d = sys.argv[1]
runs = {}
for f in sorted(glob.glob(os.path.join(d, '*.json'))):
    m = re.match(r'(.+?)-(normal|lowperf)-(\d+)\.json$', os.path.basename(f))
    if not m:
        continue
    try:
        rows = json.load(open(f))
    except Exception as e:  # a failed run is reported, not hidden
        print(f'<!-- {f}: unreadable ({e}) -->')
        continue
    for r in rows:
        runs.setdefault((m.group(1), m.group(2), r['throttle']), []).append(r)

med = lambda xs: round(st.median(xs), 1)
print('| Build | Mode | CPU | Title page: avg fps / p95 / worst ms / frames >50 ms / main thread busy | House run (straw, 3 s): avg fps / p95 / worst ms / >50 ms / busy | Load ms | n |')
print('|---|---|---|---|---|---|---|')
for (build, mode, thr), rs in sorted(runs.items(), key=lambda k: (k[0][2], k[0][1], k[0][0])):
    i = lambda k: med([r['idleIntro'][k] for r in rs])
    w = lambda k: med([r['wolfRun'][k] for r in rs])
    print(f"| {build} | {mode} | {thr} | {i('avgFps')} / {i('p95ms')} / {i('worstMs')} / {i('over50')} / {i('mainThreadBusyPct')} % "
          f"| {w('avgFps')} / {w('p95ms')} / {w('worstMs')} / {w('over50')} / {w('mainThreadBusyPct')} % "
          f"| {med([r['loadMs'] for r in rs])} | {len(rs)} |")
heaps = [(k, r['wolfRun']['heapMB'], r['wolfRun']['domNodes']) for k, rs in runs.items() for r in rs]
for b in sorted({k[0] for k, _, _ in heaps}):
    hs = [h for k, h, _ in heaps if k[0] == b]; ns = [n for k, _, n in heaps if k[0] == b]
    print(f'\n<!-- {b}: JS heap after the run {min(hs)}–{max(hs)} MB, DOM nodes {min(ns)}–{max(ns)} -->', end='')
print()
for f in sorted(glob.glob(os.path.join(d, '*-brick-*.json'))):
    rows = json.load(open(f))
    print(f"\n{os.path.basename(f)}: " + '; '.join(f"{r['throttle']}: {r['wolfRun']['avgFps']} fps, p95 {r['wolfRun']['p95ms']} ms, worst {r['wolfRun']['worstMs']} ms, {r['wolfRun']['over50']} frames >50 ms, busy {r['wolfRun']['mainThreadBusyPct']} %, heap {r['wolfRun']['heapMB']} MB" for r in rows))
