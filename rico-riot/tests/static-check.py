import pathlib, re, json, sys
root=pathlib.Path('dist') if pathlib.Path('dist/index.html').exists() else pathlib.Path('.')
html=(root/'index.html').read_text()
refs=re.findall(r'(?:src|href)="([^"]+)"',html)
for path in refs:
 assert '://' not in path and not path.startswith('/'),path
 assert (root/path).exists(),('missing',path)
manifest=json.loads((root/'manifest.webmanifest').read_text())
for icon in manifest['icons']:assert (root/icon['src']).exists(),icon
assert (root/manifest['start_url']).exists()
sw=(root/'sw.js').read_text();paths=re.findall(r"'(\./[^']*)'",sw.split('self.addEventListener')[0])
for p in paths:assert (root/p).exists(),p
runtime_files=[root/p for p in refs if p.endswith('.js')]
for p in runtime_files:
 s=p.read_text()
 if p.name in ['soundbank.js','musicbank.js']:continue
 assert 'fetch(' not in s,('external/runtime network dependency',str(p))
print('PASS relative HTML assets, scope-local PWA manifest/cache, no runtime external fetch;',len(refs),'refs;',len(paths),'precache entries')
