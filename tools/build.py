#!/usr/bin/env python3
"""Build Critical from the files in src/.

    python3 tools/build.py            join src/ into critical.src.html, then run tools/split.py
    python3 tools/build.py --check    only check that src/ and critical.src.html match, and that the lesson
                                      list in index.html is current (exit 1 if not)

The build also rewrites the lesson ID lists (var D and var LVL) between the LESSON_IDS markers in
index.html, generated from the U({...}) units and LH(...)/L(...) lessons in src/.

src/manifest.json lists the files in order. They are joined exactly as they are, so the
order matters: a file can use anything defined in a file before it (they all share one scope).

Safety: if critical.src.html was edited directly since the last build (so it no longer matches
src/.built-hash), the build stops instead of overwriting those edits. Pull them into src/ first:
    python3 tools/srcsplit.py
"""
import hashlib, json, os, re, subprocess, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(R, 'critical.src.html')
HASH = os.path.join(R, 'src', '.built-hash')


def rd(p):
    with open(os.path.join(R, p), encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def md5(t):
    return hashlib.md5(t.encode('utf-8')).hexdigest()


def assemble():
    m = json.loads(rd('src/manifest.json'))
    body = ''
    for p in m['pieces']:
        t = rd(p['file'])
        if not t.endswith('\n'):
            sys.exit('build: %s must end with a newline' % p['file'])
        body += t
    return rd(m['head']) + body[:-1] + rd(m['tail'])

ORDER = ['maths', 'theory', 'calc', 'qm', 'gp', 'gc', 'gm', 'gcs', 'am', 'ap', 'ac']


def lesson_block():
    """Return (D line, LVL line, lesson count) generated from the units in src/."""
    m = json.loads(rd('src/manifest.json'))
    seen, lv, titles, n = {}, {}, {}, 0
    for p in m['pieces']:
        t = rd(p['file'])
        starts = [x.start() for x in re.finditer(r'\bU\(\{', t)]
        for i, a in enumerate(starts):
            ut = t[a:starts[i + 1] if i + 1 < len(starts) else len(t)]
            head = ut.split('lessons:', 1)[0]
            tm = re.search(r"track:'([^']+)'", head)
            lm = re.search(r"level:(\d+)", head)
            track = tm.group(1) if tm else 'maths'
            level = int(lm.group(1)) if lm else 1
            if track not in ORDER:
                sys.exit("build: %s has a unit with track '%s' that is not in the menu. Add the track to the menu "
                         "in index.html and to ORDER in tools/build.py" % (p['file'], track))
            ls = list(re.finditer(r"(?m)^\s*LH?\(\s*'([^']+)'\s*,\s*'((?:[^'\\]|\\.)*)'", ut))
            if not ls:
                sys.exit('build: unit at %s (%s) has no lessons' % (p['file'], ut[:60].strip()))
            for x in ls:
                lid = x.group(1)
                if lid in seen:
                    sys.exit('build: lesson id %s appears twice (%s and %s)' % (lid, seen[lid], p['file']))
                seen[lid] = p['file']
                titles[lid] = re.sub(r"\\(['\\])", r'\1', x.group(2))
                lv.setdefault(track, {}).setdefault(level, []).append(lid)
                n += 1
    LVL = {}
    for k in ORDER:
        levels = lv.get(k, {})
        top = max(levels) if levels else 0
        if sorted(levels) != list(range(1, top + 1)):
            sys.exit('build: track %s levels are %s, expected exactly 1..N' % (k, sorted(levels)))
        LVL[k] = ';'.join(','.join(levels[L]) for L in range(1, top + 1))
    D = {'m': '~'.join(i + '|' + titles[i] for i in lv['maths'][1]),
         't': '~'.join(i + '|' + titles[i] for i in lv['theory'][1])}
    return 'var D=' + json.dumps(D) + ';', 'var LVL=' + json.dumps(LVL, separators=(',', ':')) + ';', n


def sync_index(check):
    p = os.path.join(R, 'index.html')
    with open(p, encoding='utf-8', newline='') as f:
        s = f.read()
    mt = re.search(r'(/\*LESSON_IDS:BEGIN[^\n]*\*/\r?\n)(.*?)(\r?\n/\*LESSON_IDS:END\*/)', s, re.S)
    if not mt:
        sys.exit('build: index.html has no LESSON_IDS:BEGIN ... LESSON_IDS:END block')
    d, lvl, n = lesson_block()
    nl = '\r\n' if mt.group(1).endswith('\r\n') else '\n'
    mid = d + nl + lvl
    if check:
        ok = mt.group(2) == mid
        print('index.html lesson list matches' if ok else
              'MISMATCH: index.html lesson list is out of date (run python3 tools/build.py)')
        return ok
    if mt.group(2) != mid:
        with open(p, 'w', encoding='utf-8', newline='') as f:
            f.write(s[:mt.start(2)] + mid + s[mt.end(2):])
    print('index.html lesson list updated (%d lessons)' % n)
    return True


def main():
    html = assemble()
    cur = rd('critical.src.html') if os.path.exists(SRC) else None
    if '--check' in sys.argv:
        ok = cur == html
        print('src/ and critical.src.html match' if ok else 'MISMATCH: src/ and critical.src.html differ')
        ok2 = sync_index(True)
        sys.exit(0 if ok and ok2 else 1)
    last = open(HASH).read().strip() if os.path.exists(HASH) else None
    if cur is not None and cur != html and last and md5(cur) != last and '--force' not in sys.argv:
        sys.exit('build: critical.src.html was edited directly since the last build.\n'
                 '  Run  python3 tools/srcsplit.py  to copy those edits into src/ first,\n'
                 '  or   python3 tools/build.py --force  to throw them away.')
    if cur != html:
        with open(SRC, 'w', encoding='utf-8', newline='\n') as f:
            f.write(html)
    with open(HASH, 'w') as f:
        f.write(md5(html) + '\n')
    print('critical.src.html built from src/ (%d files, %s)' % (len(json.loads(rd('src/manifest.json'))['pieces']), 'changed' if cur != html else 'no changes'))
    sync_index(False)
    subprocess.check_call([sys.executable, os.path.join(R, 'tools', 'split.py')])


if __name__ == '__main__':
    main()
