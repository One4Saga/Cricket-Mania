"""
pack_game_gltf.py - shrink an embedded glTF JSON game character (from glb_to_gltf_json.py) without visible change:
  * COLOR_0 (FLOAT or UNSIGNED_SHORT) -> normalized UNSIGNED_BYTE   (flat material colours)
  * WEIGHTS_0 FLOAT -> normalized UNSIGNED_BYTE, re-normalised so each vertex's four weights sum to exactly 255
  * TEXCOORD_n dropped from primitives whose material has no texture (the game material is vertex-coloured)
All three encodings are allowed by glTF 2.0. The buffer is rebuilt and compacted (unused views and accessors removed).

Usage: python3 pack_game_gltf.py in.gltf.json out.gltf.json
"""
import base64, json, struct, sys

src, dst = sys.argv[1], sys.argv[2]
g = json.load(open(src))
head, b64 = g['buffers'][0]['uri'].split(',', 1); buf = base64.b64decode(b64)
FMT = {5126: ('f', 4), 5123: ('H', 2), 5121: ('B', 1)}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def read(a):
    bv = g['bufferViews'][a['bufferView']]; c, size = FMT[a['componentType']]; n = NCOMP[a['type']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride', size * n)
    vals = [struct.unpack_from(f'<{n}{c}', buf, off + i * stride) for i in range(a['count'])]
    if a['componentType'] == 5123 and a.get('normalized'): vals = [tuple(v / 65535 for v in t) for t in vals]
    return vals


def to_u8(a, data):
    a['componentType'] = 5121; a['normalized'] = True
    for k in ('byteOffset', 'min', 'max'): a.pop(k, None)
    new_views[a['bufferView']] = data


new_views, stats = {}, {'colour': 0, 'weights': 0, 'texcoord': 0}
textured = {i for i, m in enumerate(g.get('materials', [])) if 'baseColorTexture' in m.get('pbrMetallicRoughness', {})}
for m in g['meshes']:
    for p in m['primitives']:
        at = p['attributes']
        if 'COLOR_0' in at and g['accessors'][at['COLOR_0']]['componentType'] != 5121:
            a = g['accessors'][at['COLOR_0']]
            to_u8(a, bytes(max(0, min(255, round(x * 255))) for t in read(a) for x in t)); stats['colour'] += 1
        if 'WEIGHTS_0' in at and g['accessors'][at['WEIGHTS_0']]['componentType'] == 5126:
            a = g['accessors'][at['WEIGHTS_0']]; out = bytearray()
            for t in read(a):
                q = [round(x * 255) for x in t]; q[max(range(4), key=lambda k: t[k])] += 255 - sum(q)   # exact sum
                out += bytes(max(0, min(255, x)) for x in q)
            to_u8(a, bytes(out)); stats['weights'] += 1
        if p.get('material') not in textured:
            for k in [k for k in at if k.startswith('TEXCOORD_')]: at.pop(k); stats['texcoord'] += 1

# accessors still referenced
ref = set()
for m in g['meshes']:
    for p in m['primitives']:
        ref |= set(p['attributes'].values())
        if 'indices' in p: ref.add(p['indices'])
        for t in p.get('targets', []): ref |= set(t.values())
for an in g.get('animations', []):
    for s in an['samplers']: ref |= {s['input'], s['output']}
for s in g.get('skins', []):
    if 'inverseBindMatrices' in s: ref.add(s['inverseBindMatrices'])
acc_keep = sorted(ref); amap = {o: n for n, o in enumerate(acc_keep)}
view_keep = sorted({g['accessors'][i]['bufferView'] for i in acc_keep if 'bufferView' in g['accessors'][i]}
                   | {im['bufferView'] for im in g.get('images', []) if 'bufferView' in im})
vmap = {o: n for n, o in enumerate(view_keep)}
blob, views = bytearray(), []
for old in view_keep:
    bv = dict(g['bufferViews'][old]); data = new_views.get(old)
    if data is None: o = bv.get('byteOffset', 0); data = buf[o:o + bv['byteLength']]
    else: bv.pop('byteStride', None)
    while len(blob) % 4: blob.append(0)
    bv['byteOffset'] = len(blob); bv['byteLength'] = len(data); blob += data; views.append(bv)
accs = []
for old in acc_keep:
    a = g['accessors'][old]
    if 'bufferView' in a: a['bufferView'] = vmap[a['bufferView']]
    accs.append(a)
for m in g['meshes']:
    for p in m['primitives']:
        p['attributes'] = {k: amap[v] for k, v in p['attributes'].items()}
        if 'indices' in p: p['indices'] = amap[p['indices']]
        if 'targets' in p: p['targets'] = [{k: amap[v] for k, v in t.items()} for t in p['targets']]
for an in g.get('animations', []):
    for s in an['samplers']: s['input'] = amap[s['input']]; s['output'] = amap[s['output']]
for s in g.get('skins', []):
    if 'inverseBindMatrices' in s: s['inverseBindMatrices'] = amap[s['inverseBindMatrices']]
for im in g.get('images', []):
    if 'bufferView' in im: im['bufferView'] = vmap[im['bufferView']]
g['bufferViews'], g['accessors'] = views, accs
g['buffers'][0]['byteLength'] = len(blob)
g['buffers'][0]['uri'] = head + ',' + base64.b64encode(bytes(blob)).decode()
json.dump(g, open(dst, 'w'), separators=(',', ':'))
print('PACKED', stats, 'buffer', len(buf), '->', len(blob))
