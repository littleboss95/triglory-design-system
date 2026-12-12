/* Triglory · segunda ronda de logos: soles
   La medalla como un sol: la gloria como resplandor. Rayos, coronas, amaneceres sobre franjas de horizonte
   (las capas de la impresión) y medios soles dentro del disco. */
TrigloryRonda.registra("soles", (function () {
  var RAD = Math.PI / 180;

  /* Franja entre dos curvas y = f1(x) y y = f2(x), recortada al disco de radio R (y a [xa, xb] si se dan) */
  function banda(U, f1, f2, R, xa, xb) {
    R = R || 50;
    xa = xa == null ? -R : Math.max(-R, xa);
    xb = xb == null ? R : Math.min(R, xb);
    var arriba = [], abajo = [], paso = 0.5, x;
    for (x = xa; x <= xb + 1e-9; x += paso) {
      var h = Math.sqrt(Math.max(0, R * R - x * x)), a = Math.max(f1(x), -h), b = Math.min(f2(x), h);
      if (b - a > 0.05) { arriba.push([x, a]); abajo.unshift([x, b]); }
    }
    if (arriba.length < 2) return "";
    return U.poligono(arriba.concat(abajo));
  }
  var cte = function (v) { return function () { return v; }; };

  /* Rayo que sale de (cx, cy) hacia `ang` grados, empieza a r1 y llega al borde del disco de radio R;
     w1 y w2: ancho al principio y al final */
  function rayo(U, cx, cy, ang, r1, w1, w2, R) {
    var dx = Math.cos(ang * RAD), dy = Math.sin(ang * RAD), nx = -dy, ny = dx;
    var bq = cx * dx + cy * dy, cq = cx * cx + cy * cy - R * R, t2 = -bq + Math.sqrt(bq * bq - cq);
    var p = function (t, w) { return [[cx + dx * t + nx * w / 2, cy + dy * t + ny * w / 2], [cx + dx * t - nx * w / 2, cy + dy * t - ny * w / 2]]; };
    var a = p(r1, w1), b = p(t2, w2);
    return U.poligono([a[0], b[0], b[1], a[1]]);
  }

  return [
  /* 1 · Amanecer sobre las capas: el sol y su reflejo del color, los rayos y el horizonte de tinta */
  { id: "sol-naciente", nombre: "Sol naciente", idea: "Medio sol del color con su reflejo sobre las capas del horizonte y rayos de tinta.", difuso: false,
    dibuja: function (U) {
      var hz = 4, color = U.sector(0, 20, 180, 360, 0, hz), tinta = "", k;
      for (k = 0; k < 5; k++) tinta += rayo(U, 0, hz, 180 + 30 * (k + 1), 26, 4.6, 11, 49.5);
      /* franjas del horizonte: cada capa lleva en medio el reflejo del sol, cada vez más estrecho */
      var filas = [[hz + 2.6, hz + 7.6], [hz + 11, hz + 16], [hz + 19.4, hz + 24.4], [hz + 27.8, hz + 32.8], [hz + 36.2, hz + 41.2]];
      var reflejo = [20, 15, 10.5, 6.5, 0];
      filas.forEach(function (f, i) {
        var w = reflejo[i], g = 1.6;
        if (w > 0) {
          color += banda(U, cte(f[0]), cte(f[1]), 50, -w, w);
          tinta += banda(U, cte(f[0]), cte(f[1]), 50, null, -w - g) + banda(U, cte(f[0]), cte(f[1]), 50, w + g, null);
        } else tinta += banda(U, cte(f[0]), cte(f[1]), 50);
      });
      return { color: color, tinta: tinta };
    } },

  /* 2 · El podio: el sol sale detrás del escalón del ganador */
  { id: "sol-podio", nombre: "Sol del podio", idea: "Un sol con rayos del color que sale tras los tres escalones de tinta del podio.", difuso: false,
    dibuja: function (U) {
      /* el podio en tres bloques: centro (1.º) alto, izquierda (2.º) medio, derecha (3.º) bajo */
      var e1 = 7, e2 = 16, e3 = 24, cy = 6, r = 18, k;
      var esc = function (x) { return x < -15 ? e2 : x > 15 ? e3 : e1; };
      var tinta = banda(U, esc, cte(60), 50);
      /* medio sol sobre el escalón del ganador, con un aire entre los dos */
      var color = U.sector(0, r, 180, 360, 0, cy - 1.8);
      for (k = 0; k <= 8; k++) color += rayo(U, 0, cy - 1.8, 180 + 22.5 * k, r + 5.5, 3.4, 9.4, 49.5);
      return { color: color, tinta: tinta };
    } },

  /* 3 · Sol de capas, con la trama suave del logo actual */
  { id: "sol-capas", nombre: "Sol de capas", idea: "El sol del color impreso capa a capa sobre un horizonte de tinta que se adelgaza hacia abajo.", difuso: true,
    dibuja: function (U) {
      var disco = U.enDisco(50);
      /* el sol, grande, se hunde en el horizonte; el mar son capas que adelgazan hacia abajo */
      var sol = U.suave(U.y(disco, U.enDisco(34, 0, -10), function (x, y) { return y < 11; }));
      var mar = U.suave(U.y(disco, function (x, y) { return y > 16; }));
      var op = { filas: 15, lleno: 0.64 };
      var tope = function (t) { return function (x, y) { return Math.abs(y) > 50 ? 0 : t(x, y); }; };
      return { color: U.lineas(tope(sol), op),
        tinta: U.lineas(tope(mar), { filas: 15, lleno: 0.64, grueso: function (x, y) { return 1.2 - (y - 16) / 38; } }) };
    } },

  /* 4 · Corona en giro: rayos curvos del color alrededor de un núcleo de tinta */
  { id: "sol-giro", nombre: "Corona en giro", idea: "Una corona de rayos curvos del color que gira alrededor de un núcleo de tinta.", difuso: false,
    dibuja: function (U) {
      var color = "", n = 12, k, r0 = 23, R = 49.5, giro = 1.5, ancho = 15;
      for (k = 0; k < n; k++) {
        var a0 = k * 360 / n, ida = [], vuelta = [], r;
        for (r = r0; r <= R + 1e-9; r += 1.5) {
          var a = a0 + giro * (r - r0), w = ancho * (0.55 + 0.45 * (r - r0) / (R - r0));
          ida.push([r * Math.cos(a * RAD), r * Math.sin(a * RAD)]);
          vuelta.unshift([r * Math.cos((a + w) * RAD), r * Math.sin((a + w) * RAD)]);
        }
        color += U.poligono(ida.concat(vuelta));
      }
      return { color: color, tinta: U.disco(17) };
    } },

  /* 5 · Orbe: el disco partido en bandas que se abren desde el ecuador */
  { id: "sol-orbe", nombre: "Orbe", idea: "El disco partido en bandas curvas: el corazón y los casquetes del color y dos bandas de tinta.", difuso: false,
    dibuja: function (U) {
      var curva = function (y0) { return function (x) { return y0 * (1 + 0.62 * (1 - (x / 50) * (x / 50))); }; };
      var color = banda(U, cte(-60), curva(-24), 50) + banda(U, cte(-7), cte(7), 50) + banda(U, curva(24), cte(60), 50);
      var tinta = banda(U, curva(-20.6), cte(-10.4), 50) + banda(U, cte(10.4), curva(20.6), 50);
      return { color: color, tinta: tinta };
    } },

  /* 6 · Luz rasante: la medalla iluminada de lado, en trama diagonal */
  { id: "sol-rasante", nombre: "Luz rasante", idea: "La medalla bañada por el sol en líneas diagonales: el color es la luz y la tinta la sombra.", difuso: true,
    dibuja: function (U) {
      var disco = U.suave(U.enDisco(48.5), 2.2);
      /* luz de 0 a 1: viene de arriba a la derecha */
      var luz = function (x, y) { return Math.max(0, Math.min(1, 0.5 + 1.5 * (x - y) / 141)); };
      var op = function (d) { return { filas: 10, lleno: 0.86, angulo: -45, desfase: d, minimo: 0.2, realce: 1.5 }; };
      return { color: U.lineas(function (x, y) { return disco(x, y) * luz(x, y); }, op(0)),
        tinta: U.lineas(function (x, y) { return disco(x, y) * (1 - luz(x, y)); }, op(0.5)) };
    } }
  ];
})());
