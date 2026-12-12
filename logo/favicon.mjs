/* Triglory · favicon
   Saca logo/favicon.svg con la medalla de la media luna del logo, en pervinca. El dibujo sale del mismo motor de
   líneas que el logo (logo/motor.js): aquí solo se le pide con menos filas, para que se lea a 16 px, y sin el
   difuminado, que a ese tamaño lo emborrona.

   Uso:  node logo/favicon.mjs [filas]      (de serie, 7 filas)
   La media luna va en la tinta de la página: oscura con el navegador en claro y clara con el navegador en oscuro.
   favicon.png (64 px) es una captura de este SVG; hay que rehacerla si cambia. */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const motor = createRequire(import.meta.url)("./motor.js");
const PERVINCA = "#8fa8ff", TINTA = "#101312", TINTA_CLARA = "#f3f4f1";
const FILAS = Number(process.argv[2]) || 7, LLENO = 0.7;

const t = motor.trazos("luna", FILAS, LLENO);
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 -52 104 104">' +
  "<style>.t{fill:" + TINTA + "}@media (prefers-color-scheme:dark){.t{fill:" + TINTA_CLARA + "}}</style>" +
  '<path fill="' + PERVINCA + '" d="' + t.color + '"/><path class="t" d="' + t.tinta + '"/></svg>\n';
writeFileSync(join(AQUI, "favicon.svg"), svg, "utf8");
console.log("favicon.svg", FILAS, "filas,", svg.length, "bytes");
