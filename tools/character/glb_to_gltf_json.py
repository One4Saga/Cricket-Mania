"""Convert a .glb into a single-file glTF JSON with the binary buffer embedded (for hosts that serve .json only)."""
import struct, json, base64, sys
src, dst = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read(); magic, _ver, length = struct.unpack('<4sII', b[:12]); assert magic == b'glTF'
off, js, binary = 12, None, None
while off < length:
    clen, ctype = struct.unpack('<II', b[off:off + 8]); chunk = b[off + 8:off + 8 + clen]; off += 8 + clen
    if ctype == 0x4E4F534A: js = json.loads(chunk)
    elif ctype == 0x004E4942: binary = chunk
js['buffers'][0]['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(binary).decode()
open(dst, 'w').write(json.dumps(js, separators=(',', ':')))
