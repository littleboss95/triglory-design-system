/* Triglory · materiales
   Los colores de filamento con los que se fabrican las piezas y cómo se ven en los modelos 3D. Sirve igual en el
   navegador (window.TrigloryMateriales) y en Node (require). */
(function (raiz, fabrica) {
  var m = fabrica();
  if (typeof module === "object" && module.exports) module.exports = m; else raiz.TrigloryMateriales = m;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Paleta que se ofrece al personalizar una pieza. `metal`: PLA seda; `glow`: brilla a oscuras */
  var FILAMENTOS = [
    { id: "negro", nombre: "Negro", hex: "#1c201e" }, { id: "blanco", nombre: "Blanco", hex: "#eceee9" },
    { id: "gris", nombre: "Gris", hex: "#8c948f" }, { id: "plata", nombre: "Plata", hex: "#e2e5e6", metal: true },
    { id: "oro", nombre: "Oro", hex: "#e0b03c", metal: true }, { id: "bronce", nombre: "Bronce", hex: "#b8743c", metal: true },
    { id: "rojo", nombre: "Rojo", hex: "#d8342b" }, { id: "naranja", nombre: "Naranja", hex: "#f07a1a" },
    { id: "amarillo", nombre: "Amarillo", hex: "#f4c81f" }, { id: "lima", nombre: "Lima", hex: "#d1ff00" },
    { id: "verde", nombre: "Verde", hex: "#1f9d48" }, { id: "azul", nombre: "Azul", hex: "#0637d6" },
    { id: "morado", nombre: "Morado", hex: "#6a3fd0" }, { id: "rosa", nombre: "Rosa", hex: "#ef5da8" },
    { id: "brilla", nombre: "Brilla a oscuras", hex: "#c9e9d4", glow: true }
  ];
  /* Lo que emite el filamento que brilla, con la luz apagada */
  var COLOR_BRILLO = "#7dffb2";

  /* Acabado de serie de un filamento en pantalla (material estándar de three.js) */
  var ACABADO = { metal: { roughness: 0.34, metalness: 1 }, plastico: { roughness: 0.55, metalness: 0 } };

  /* Un material por papel dentro de un modelo. Los metálicos necesitan un entorno que reflejar (`env`: cuánto) */
  var MATERIAL = {
    tinta: { color: "#1c201e", roughness: 0.62, metalness: 0 },
    gris: { color: "#8c948f", roughness: 0.75, metalness: 0 },
    acento: { color: "#8fa8ff", roughness: 0.42, metalness: 0.08 },   // el color del evento: pervinca, si la página no da --accent
    claro: { color: "#eceee9", roughness: 0.6, metalness: 0 },
    sobreacento: { color: "#1c201e", roughness: 0.6, metalness: 0 },   // texto sobre el color del evento: --on-accent
    brillo: { color: "#c9e9d4", roughness: 0.55, metalness: 0, glow: true },
    /* Plata en tres tonos: lo que sobresale, pulido y claro; el fondo, más oscuro y mate, como en una medalla fundida */
    plata: { color: "#e2e5e6", roughness: 0.3, metalness: 1, metal: true, env: 0.8 },
    platamedia: { color: "#a2a8ab", roughness: 0.42, metalness: 1, metal: true, env: 0.75 },
    plataoscura: { color: "#5f6568", roughness: 0.55, metalness: 1, metal: true, env: 0.7 },
    /* El metal del núcleo y de las letras del trofeo: de serie en oro; también en plata o en bronce */
    oro: { color: "#e0b03c", roughness: 0.3, metalness: 1, metal: true, env: 0.9 },
    /* Las piezas con puesto: el relieve y el fondo. De serie en oro (primer puesto) */
    puesto: { color: "#e0b03c", roughness: 0.3, metalness: 1, metal: true, env: 0.9 },
    puestofondo: { color: "#5e4a19", roughness: 0.5, metalness: 1, metal: true, env: 0.75 }
  };

  /* El metal de cada puesto. `relieve` es lo que sobresale y `fondo`, el cuerpo de la pieza, más oscuro y mate.
     En CSS, las muestras son .metal-oro, .metal-plata y .metal-bronce (css/componentes/placa.css) */
  var PUESTOS = [
    { puesto: 1, nombre: "primero", metal: "oro",
      relieve: { hex: "#e0b03c", roughness: 0.3, metalness: 1, metal: true, env: 0.9 },
      fondo: { hex: "#5e4a19", roughness: 0.5, metalness: 1, metal: true, env: 0.75 } },
    { puesto: 2, nombre: "segundo", metal: "plata",
      relieve: { hex: "#d3d7da", roughness: 0.32, metalness: 1, metal: true, env: 0.8 },
      fondo: { hex: "#5a5e61", roughness: 0.5, metalness: 1, metal: true, env: 0.7 } },
    { puesto: 3, nombre: "tercero", metal: "bronce",
      relieve: { hex: "#b8743c", roughness: 0.34, metalness: 1, metal: true, env: 0.9 },
      fondo: { hex: "#4e3119", roughness: 0.5, metalness: 1, metal: true, env: 0.75 } }
  ];

  return { FILAMENTOS: FILAMENTOS, COLOR_BRILLO: COLOR_BRILLO, ACABADO: ACABADO, MATERIAL: MATERIAL, PUESTOS: PUESTOS };
});
