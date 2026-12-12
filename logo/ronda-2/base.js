/* Triglory · segunda ronda de logos: la base
   Los tres dibujos de la primera ronda (aro y núcleo, canto y media luna), rehechos con las utilidades de esta
   para tenerlos al lado de las variantes nuevas. Son el punto de partida: circulares y a dos tintas. */
TrigloryRonda.registra("base", (function () {
  /* Como en la primera ronda, las líneas no pasan del alto del disco */
  var tope = function (U, region) { var t = U.suave(region); return function (x, y) { return Math.abs(y) > 50 ? 0 : t(x, y); }; };
  return [
  { id: "base-aro", nombre: "Aro y núcleo", idea: "Un aro del color del evento y un núcleo de tinta.", difuso: true,
    dibuja: function (U) {
      return { color: U.lineas(tope(U, U.enAnillo(27, 50)), { filas: 15, lleno: 0.64 }), tinta: U.lineas(tope(U, U.enDisco(14)), { filas: 15, lleno: 0.64 }) };
    } },
  { id: "base-canto", nombre: "Canto", idea: "Un disco del color del evento y un canto de tinta.", difuso: true,
    dibuja: function (U) {
      return { color: U.lineas(tope(U, U.enDisco(29)), { filas: 15, lleno: 0.64 }), tinta: U.lineas(tope(U, U.enAnillo(38.5, 50)), { filas: 15, lleno: 0.64 }) };
    } },
  { id: "base-luna", nombre: "Media luna", idea: "Dos lunas: la del color y la de tinta.", difuso: true,
    dibuja: function (U) {
      var disco = U.enDisco(50);
      return { color: U.lineas(tope(U, U.y(disco, U.enDisco(44, -13, -13))), { filas: 15, lleno: 0.64 }),
        tinta: U.lineas(tope(U, U.y(disco, U.no(U.enDisco(52.5, -13, -13)))), { filas: 15, lleno: 0.64 }) };
    } }
];
})());
