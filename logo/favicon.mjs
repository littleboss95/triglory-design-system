/* Triglory · favicon
   Saca logo/favicon.svg con la medalla del logo, la misma del menú: Paso, con el disco en pervinca. Los trazados
   son los del logo (logo/dibujos.js, por el motor de logo/motor.js), sin el difuminado, que a 16 px lo emborrona.

   Uso:  node logo/favicon.mjs [dibujo] [filas]      (de serie, paso; las filas solo cuentan en los dibujos de la
                                                      primera ronda: aro, canto y luna, que salen bien con 7)
   El canto va en la tinta de la página: oscura con el navegador en claro y clara con el navegador en oscuro.
   favicon.png (64 px) es una captura de este SVG; hay que rehacerla si cambia. */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const motor = createRequire(import.meta.url)("./motor.js");
const PERVINCA = "#8fa8ff", TINTA = "#101312", TINTA_CLARA = "#f3f4f1";
const LOGO = process.argv[2] || "paso", FILAS = Number(process.argv[3]) || 7, LLENO = 0.7;
motor.anade(createRequire(import.meta.url)("./dibujos.js"));

const t = motor.trazos(LOGO, FILAS, LLENO);
const color = '<path fill="' + PERVINCA + '" d="' + t.color + '"/>', tinta = '<path class="t" d="' + t.tinta + '"/>';
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 -52 104 104">' +
  "<style>.t{fill:" + TINTA + "}@media (prefers-color-scheme:dark){.t{fill:" + TINTA_CLARA + "}}</style>" +
  (motor.LOGOS[LOGO].encima === "color" ? tinta + color : color + tinta) + "</svg>\n";
writeFileSync(join(AQUI, "favicon.svg"), svg, "utf8");
console.log("favicon.svg", LOGO + ",", svg.length, "bytes");
