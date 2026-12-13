/* Triglory · dibujos elegidos de la segunda ronda
   Saca logo/dibujos.js con los trazados ya hechos de las variantes de logo/ronda-2 que pasan al selector de
   logo, para no cargar en cada página las utilidades y los cuatro territorios de la ronda.

   Uso:  node logo/dibujos.mjs      (después de tocar ELEGIDOS o una de esas variantes) */
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const pide = createRequire(import.meta.url);

/* id en data-logo → variante de la ronda, con el nombre que sale en el selector. «paso» es el logo decidido:
   tiene que estar siempre */
const ELEGIDOS = [
  ["paso", "des-paso", "Paso"],
  ["desfase", "des-desfase", "Desfase"],
  ["mitades", "ecl-mitades", "Mitades"],
  ["ondas", "tres-ondas", "Tres ondas"]
];

/* Los territorios se apuntan en TrigloryRonda, que en el navegador es global */
const R = globalThis.TrigloryRonda = pide("./ronda-2/util.js");
["desplazadas", "eclipses", "tres"].forEach((t) => pide("./ronda-2/" + t + ".js"));

const dibujos = {};
for (const [id, variante, nombre] of ELEGIDOS) {
  const v = R.variantes.find((x) => x.id === variante);
  if (!v) throw new Error("No hay ninguna variante «" + variante + "»");
  const t = R.trazos(variante);
  dibujos[id] = { nombre, nota: v.idea, ronda: variante, fijo: { color: t.color, tinta: t.tinta }, difuso: v.difuso, encima: v.encima };
}

const js = "/* Triglory · dibujos elegidos de la segunda ronda. Generado por logo/dibujos.mjs a partir de logo/ronda-2:\n" +
  "   no editar a mano. Va siempre (trae Paso, el logo), después de logo/motor.js y antes de logo/logo.js. */\n" +
  "(function (raiz) {\n" +
  "  var D = " + JSON.stringify(dibujos) + ";\n" +
  "  if (typeof module === \"object\" && module.exports) module.exports = D;\n" +
  "  else { raiz.TrigloryDibujos = D; if (raiz.TrigloryMotor) raiz.TrigloryMotor.anade(D); }\n" +
  "})(typeof self !== \"undefined\" ? self : this);\n";
writeFileSync(join(AQUI, "dibujos.js"), js, "utf8");
console.log("dibujos.js", Object.keys(dibujos).map((k) => k + " " + (dibujos[k].fijo.color.length + dibujos[k].fijo.tinta.length)).join(", "), "·", js.length, "bytes");
