import pathlib,re
root=pathlib.Path('dist') if pathlib.Path('dist/game.js').exists() else pathlib.Path('.')
game=(root/'game.js').read_text()
actions=set(re.findall(r'data-act="([a-z-]+)"',game));handlers=set(re.findall(r"case'([a-z-]+)'\s*:",game))
assert actions<=handlers,('missing UI click cases',actions-handlers)
assert "case'endless':if(Engine.extract(s,true)){scene='play';hide();events()}" in game
assert "function upgradePanel(){if(s.phase!=='upgrade'||training)return" in game
assert "function end(){if(training||scene==='over')return" in game
print('PASS all',len(actions),'rendered menu actions have handlers; endless event consumed once, duplicate end guarded.')
# Verify every declared mod/relic has a graphic insignia or explicit fallback.
data=(root/'assets/data.js').read_text()
upgrade_block=data.split('upgrades:[')[1].split('synergies:[')[0]
ids=set(re.findall(r"id:'([a-z-]+)'",upgrade_block));icons=(root/'assets/icons.js').read_text()
assert all(re.search(r'\b'+x+r':',icons) for x in ids),('missing icon',ids)
print('PASS',len(ids),'module/relic icons and definitions')
