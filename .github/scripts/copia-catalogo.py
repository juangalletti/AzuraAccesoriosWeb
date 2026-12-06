"""Guarda una copia del catálogo (productos visibles + fotos) dentro de la web.

La tienda la usa si Supabase no responde (por ejemplo, si el proyecto se pausa),
así los clientes siguen viendo los productos reales y pueden pedir por WhatsApp.

Uso: python .github/scripts/copia-catalogo.py   (desde la raíz del repositorio)
Crea/actualiza catalogo/productos.json y catalogo/fotos/.
"""
import json, os, sys, urllib.request

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_KEY"]
DIR = "catalogo"
FOTOS = os.path.join(DIR, "fotos")


def get(url):
    req = urllib.request.Request(url, headers={"apikey": SUPABASE_KEY})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


rows = json.loads(get(f"{SUPABASE_URL}/rest/v1/products?select=*&visible=eq.true&order=sort_order,id"))
if not rows:
    sys.exit("La base no devolvió productos; no se toca la copia anterior.")

os.makedirs(FOTOS, exist_ok=True)
usadas = set()
for r in rows:
    url = r.get("image_url")
    if not url or not url.startswith("http"):
        continue                      # fotos que ya están en la web (img/...)
    nombre = f"{r['id']}-{url.rsplit('/', 1)[-1].split('?')[0]}"
    destino = os.path.join(FOTOS, nombre)
    if not os.path.exists(destino):   # cada foto subida tiene nombre único: solo se baja si es nueva
        try:
            data = get(url)
        except Exception as e:
            print(f"No se pudo bajar la foto de {r['name']}: {e}")
            continue
        with open(destino, "wb") as f:
            f.write(data)
    usadas.add(nombre)
    r["image_url"] = f"{DIR}/fotos/{nombre}"

for f in os.listdir(FOTOS):           # fotos de productos borrados o reemplazados
    if f not in usadas:
        os.remove(os.path.join(FOTOS, f))

with open(os.path.join(DIR, "productos.json"), "w", encoding="utf-8") as f:
    json.dump(rows, f, ensure_ascii=False, indent=1)
print(f"Copia lista: {len(rows)} productos, {len(usadas)} fotos")
