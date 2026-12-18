import json, sys

game = open('game.js').read()
for module in ['scenery', 'characters', 'studio', 'live', 'world1', 'world', 'packs']:
    game = game.replace('/*__' + module.upper() + '__*/', open(module + '.js').read())
t = open('template.html').read().replace('__IMG_JSON__', json.dumps({}))
t = t.replace('__DATA_JS__', open('data.js').read()).replace('__GAME_JS__', game)
out = sys.argv[1]
open(out, 'w').write(t)
print(out, len(t))
