"""Adds every t('key', 'English text') found in src/ to src/i18n/en.json (never overwrites existing keys)."""
import glob, json, re
pat = re.compile(r"""\bt\(\s*'([\w.]+)'\s*,\s*'((?:[^'\\]|\\.)*)'""")
path = 'src/i18n/en.json'
d = json.load(open(path, encoding='utf-8'))
added = 0
for f in glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True):
    for key, text in pat.findall(open(f, encoding='utf-8').read()):
        ns, _, name = key.partition('.')
        node = d.setdefault(ns, {})
        if name not in node:
            node[name] = text.replace("\\'", "'"); added += 1
json.dump(d, open(path, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
print('added', added, 'keys')
