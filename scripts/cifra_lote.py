#!/usr/bin/env python3
"""Cifra un lote de costos/altas/precios para el Máster (v346).
Uso: python3 scripts/cifra_lote.py NOMBRE lote.json
lote.json (en claro, NUNCA subirlo al repo), por ejemplo:
  {"COSUPD": [["2026-12-04c", {"x12": {"c": 352.35}}]]}
Solo usa la llave PÚBLICA (produccion/llave.txt): cualquiera puede cifrar,
solo el Máster (llave privada en dueno/prod) puede abrirlo.
Escribe produccion/lotes/NOMBRE.json y agrega NOMBRE a produccion/lotes/indice.txt."""
import sys, os, json, base64
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
nom, src = sys.argv[1], sys.argv[2]
assert nom.replace('-', '').replace('_', '').isalnum()
pt = json.dumps(json.load(open(src, encoding='utf-8')), ensure_ascii=False).encode()
pub = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), base64.b64decode(open(os.path.join(R, 'produccion/llave.txt')).read().strip()))
eph = ec.generate_private_key(ec.SECP256R1())
e = eph.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
k = HKDF(hashes.SHA256(), 32, salt=e, info=b'ARBA-produccion').derive(eph.exchange(ec.ECDH(), pub))
iv = os.urandom(12)
d = AESGCM(k).encrypt(iv, pt, None)
b = lambda x: base64.b64encode(x).decode()
os.makedirs(os.path.join(R, 'produccion/lotes'), exist_ok=True)
json.dump({'e': b(e), 'i': b(iv), 'd': b(d)}, open(os.path.join(R, 'produccion/lotes', nom + '.json'), 'w'))
ip = os.path.join(R, 'produccion/lotes/indice.txt')
L = open(ip).read().split() if os.path.exists(ip) else []
if nom not in L:
    L.append(nom)
open(ip, 'w').write('\n'.join(L) + '\n')
print('ok', nom)
