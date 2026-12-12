/* Triglory · iconos
   Los dibujos usan las variables y las clases de la página (.d-a, .d-p…), así que tienen que ir dentro de ella:
   un <use> a un archivo de fuera no las hereda. Este guion saca iconos/iconos.js, que mete los símbolos de
   iconos/iconos.svg al principio del <body> y deja la lista en window.TrigloryIconos.

   Uso:  node iconos/genera.mjs      (después de tocar iconos.svg) */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const svg = readFileSync(join(AQUI, "iconos.svg"), "utf8").trim();
const ids = [...svg.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);
const js = "/* Triglory · iconos. Generado por iconos/genera.mjs a partir de iconos.svg: no editar a mano. */\n" +
  "(function () {\n" +
  "  var svg = " + JSON.stringify(svg) + ";\n" +
  "  window.TrigloryIconos = " + JSON.stringify(ids) + ";\n" +
  "  var pon = function () { document.body.insertAdjacentHTML(\"afterbegin\", svg); };\n" +
  "  if (document.body) pon(); else document.addEventListener(\"DOMContentLoaded\", pon);\n" +
  "})();\n";
writeFileSync(join(AQUI, "iconos.js"), js, "utf8");
console.log("iconos.js", ids.length, "símbolos,", js.length, "bytes");
