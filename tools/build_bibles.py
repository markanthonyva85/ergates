"""Turns eBible USFM folders into compact JSON for the app.
Usage: python3 -I build_bibles.py <usfm_dir> <out.json> <label>
Output: {"name": label, "books": [[code, name, [[verse,...], ...chapters]], ...]} in standard 66-book order."""
import glob, json, re, sys

ORDER = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()

def clean(s):
    s = re.sub(r'\\f\s.*?\\f\*', '', s)               # footnotes
    s = re.sub(r'\\x\s.*?\\x\*', '', s)               # cross references
    s = re.sub(r'\\\+?w\s+([^|\\]*)\|[^\\]*\\\+?w\*', r'\1', s)  # words with strong numbers
    s = re.sub(r'\\\+?[a-z]+\d?\*?', '', s)            # remaining markers
    s = s.replace('|', '').replace('¶', '')
    return re.sub(r'\s+', ' ', s).strip()

def parse(path):
    code = name = None
    chapters, ch, vs = [], None, None
    for line in open(path, encoding='utf-8-sig'):
        line = line.rstrip('\n')
        if line.startswith('\\id '):
            code = line.split()[1].upper()
        elif line.startswith('\\toc2 ') or (line.startswith('\\h ') and not name):
            name = clean(line.split(' ', 1)[1])
        elif line.startswith('\\c '):
            ch = int(line.split()[1]); vs = {}; chapters.append((ch, vs))
        elif line.startswith('\\v ') and vs is not None:
            m = re.match(r'\\v\s+(\d+)(?:-(\d+))?\s*(.*)', line)
            if m:
                vs[int(m.group(1))] = clean(m.group(3))
        elif vs is not None and vs and not line.startswith('\\') :
            k = max(vs); vs[k] = clean(vs[k] + ' ' + line)
        elif vs is not None and vs and re.match(r'\\(q\d?|m|p|li\d?|pi\d?)\s+\S', line):
            k = max(vs); vs[k] = clean(vs[k] + ' ' + re.sub(r'^\\\w+\s+', '', line))
    return code, name, chapters

def main(src, out, label):
    books = {}
    for f in sorted(glob.glob(src + '/*.usfm')):
        code, name, chapters = parse(f)
        if code not in ORDER or not chapters:
            continue
        arr = []
        for _, vs in chapters:
            n = max(vs) if vs else 0
            arr.append([vs.get(i, '') for i in range(1, n + 1)])
        books[code] = [code, name or code, arr]
    missing = [c for c in ORDER if c not in books]
    if missing:
        raise SystemExit('missing books: %s' % missing)
    json.dump({'name': label, 'books': [books[c] for c in ORDER]}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    verses = sum(len(c) for b in books.values() for c in b[2])
    print(out, 'books', len(books), 'verses', verses)

main(*sys.argv[1:4])
