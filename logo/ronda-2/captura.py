# -*- coding: utf-8 -*-
"""Captura la hoja de la segunda ronda de logos y dice si alguna variante falla.

Uso:  python -I logo/ronda-2/captura.py <carpeta de salida> [territorio] [version]
      territorio: soles | desplazadas | eclipses | tres (sin él, todos)
      version:    claro-pervinca (de serie), oscuro-lima, claro-azul…
Deja <territorio>-<version>.png (la hoja entera, partida en trozos de 1800 px de alto si es muy larga)
y una ampliación de cada variante en <carpeta>/<id>.png. Necesita Playwright y Chrome."""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright

AQUI = Path(__file__).resolve().parent
salida = Path(sys.argv[1]); salida.mkdir(parents=True, exist_ok=True)
territorio = sys.argv[2] if len(sys.argv) > 2 else ""
version = sys.argv[3] if len(sys.argv) > 3 else "claro-pervinca"
url = AQUI.joinpath("hoja.html").as_uri() + "?v=" + version + ("&solo=" + territorio if territorio else "")
errores = []

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    pg = b.new_context(viewport={"width": 1360, "height": 900}, device_scale_factor=1).new_page()
    pg.on("pageerror", lambda e: errores.append("pageerror: " + str(e)))
    pg.on("console", lambda m: errores.append(m.type + ": " + m.text) if m.type == "error" and "ERR_FILE_NOT_FOUND" not in m.text else None)
    pg.goto(url)
    pg.wait_for_timeout(1200)
    informe = pg.evaluate("window.r2Informe ? window.r2Informe() : []")
    nombre = (territorio or "todos") + "-" + version
    alto = pg.evaluate("document.documentElement.scrollHeight")
    for k, y in enumerate(range(0, alto, 1800)):
        pg.screenshot(path=str(salida / ("%s-%02d.png" % (nombre, k))), clip={"x": 0, "y": y, "width": 1360, "height": min(1800, alto - y)}, full_page=True)
    for d in informe:
        if d["territorio"] == "base" and territorio:
            continue
        pg.locator("#" + d["id"] + " .r2-grande svg").screenshot(path=str(salida / (d["id"] + ".png")))
    b.close()

for d in informe:
    if d["territorio"] == "base" and territorio:
        continue
    print("%-28s %-12s color %6s  tinta %6s  caja %s %s" % (d["id"], d["territorio"], d.get("color", "-"), d.get("tinta", "-"), d.get("caja", "-"), ("  FALLO: " + d["error"]) if d["error"] else ""))
print("variantes:", len([d for d in informe if not (d["territorio"] == "base" and territorio)]), "| con fallo:", len([d for d in informe if d["error"]]))
print("errores de página:", len(errores))
for e in errores[:10]:
    print("  ", e[:300])
