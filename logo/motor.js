/* Triglory · motor del logo
   La medalla del logo es una trama de líneas: la silueta de cada tinta se desenfoca y ese tono es el grueso de
   cada línea, que por eso acaba en punta. Hay tres dibujos a prueba (aro y núcleo, canto y media luna), cada uno
   a dos tintas: `color`, la del evento, y `tinta`, la del texto.
   Unidades: el disco mide 100 de diámetro y está centrado en (0, 0).
   No toca la página: sirve igual en el navegador (window.TrigloryMotor) y en Node (require). */
(function (raiz, fabrica) {
  var m = fabrica();
  if (typeof module === "object" && module.exports) module.exports = m; else raiz.TrigloryMotor = m;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ---------- Los tres dibujos ---------- */
  var r2 = function (x, y) { return x * x + y * y; };
  var aro = function (ri) { return function (x, y) { var q = r2(x, y); return q <= 2500 && q >= ri * ri; }; };
  var disco = function (r) { return function (x, y) { return r2(x, y) <= r * r; }; };
  var LOGOS = {
    aro: { nombre: "Aro y núcleo", color: aro(27), tinta: disco(14) },
    canto: { nombre: "Canto", color: disco(29), tinta: aro(38.5) },
    luna: {
      nombre: "Media luna",
      color: function (x, y) { return r2(x, y) <= 2500 && r2(x + 13, y + 13) <= 44 * 44; },
      tinta: function (x, y) { return r2(x, y) <= 2500 && r2(x + 13, y + 13) >= 52.5 * 52.5; } }
  };
  /* Difuminado «medio»: la línea adelgaza y un desenfoque le quita el filo. Las dos medidas, en partes de fila */
  var DIFUSO = { lleno: 0.64, radio: 0.105 };

  /* ---------- Trama de líneas ---------- */
  var T = { realce: 1.25, minimo: 0.14, dx: 0.5, x0: -62, y0: -62, lado: 124, radio: 3.4 };
  var N = Math.round(T.lado / T.dx) + 1;
  var red = function (v) { return Math.round(v * 100) / 100; };

  /* Silueta desenfocada: dos pasadas de media móvil a lo ancho y dos a lo alto */
  function campo(dentro) {
    var a = new Float32Array(N * N), b = new Float32Array(N * N), i, j, r = Math.max(1, Math.round(T.radio / T.dx)), n = 2 * r + 1;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) if (dentro(T.x0 + i * T.dx, T.y0 + j * T.dx)) a[j * N + i] = 1;
    var pasada = function (o, d, salto, linea) {
      for (var q = 0; q < N; q++) {
        var base = q * linea, suma = 0, k;
        for (k = -r; k < N + r; k++) {
          if (k + r < N) suma += o[base + (k + r) * salto];
          if (k - r - 1 >= 0) suma -= o[base + (k - r - 1) * salto];
          if (k >= 0 && k < N) d[base + k * salto] = suma / n;
        }
      }
    };
    pasada(a, b, 1, N); pasada(b, a, 1, N);
    pasada(a, b, N, 1); pasada(b, a, N, 1);
    return a;
  }
  function simplifica(p) {
    if (p.length < 3) return p;
    var out = [p[0]], k = 0;
    for (var i = 2; i < p.length; i++) {
      var a = p[k], b = p[i], bien = true;
      for (var m = k + 1; m < i; m++) {
        var t = a[1] + (b[1] - a[1]) * (p[m][0] - a[0]) / (b[0] - a[0]);
        if (Math.abs(t - p[m][1]) > 0.03) { bien = false; break; }
      }
      if (!bien) { out.push(p[i - 1]); k = i - 1; }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  /* Una tinta: c es su silueta desenfocada. Cada fila sale como una cinta que acaba en punta.
     `lleno` es la parte de la fila que ocupa la línea donde hay todo el tono */
  function plancha(c, filas, lleno) {
    var paso = 100 / filas, g = paso * lleno, d = "", j, i;
    for (j = 0; j < filas; j++) {
      var yc = -50 + (j + 0.5) * paso, fy = (yc - T.y0) / T.dx, f0 = Math.floor(fy), w = fy - f0, tramo = [];
      var cierra = function () {
        if (tramo.length > 1) {
          var p = simplifica(tramo), u;
          d += "M" + red(p[0][0] - T.dx) + " " + red(yc);
          for (u = 0; u < p.length; u++) d += "L" + red(p[u][0]) + " " + red(yc - p[u][1] / 2);
          d += "L" + red(p[p.length - 1][0] + T.dx) + " " + red(yc);
          for (u = p.length - 1; u >= 0; u--) d += "L" + red(p[u][0]) + " " + red(yc + p[u][1] / 2);
          d += "Z";
        }
        tramo = [];
      };
      for (i = 0; i < N; i++) {
        var v = c[f0 * N + i] * (1 - w) + c[(f0 + 1) * N + i] * w, t = g * Math.min(1, v * T.realce);
        if (t > g * T.minimo) tramo.push([T.x0 + i * T.dx, t]); else cierra();
      }
      cierra();
    }
    return d;
  }
  /* Los dos trazados (atributo `d` de un <path>) de un dibujo con tantas filas */
  var campos = {}, cache = {};
  function trazos(id, filas, lleno) {
    if (!LOGOS[id]) throw new Error("No hay ningún dibujo «" + id + "»");
    lleno = lleno || DIFUSO.lleno;
    var k = id + "|" + filas + "|" + lleno;
    if (cache[k]) return cache[k];
    var c = campos[id] || (campos[id] = { color: campo(LOGOS[id].color), tinta: campo(LOGOS[id].tinta) });
    return (cache[k] = { color: plancha(c.color, filas, lleno), tinta: plancha(c.tinta, filas, lleno) });
  }
  /* El desenfoque que acompaña a esas filas: un <filter> con este id */
  function filtro(id, filas) {
    return '<filter id="' + id + '" filterUnits="userSpaceOnUse" x="-62" y="-62" width="124" height="124" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur stdDeviation="' + red(DIFUSO.radio * 100 / filas) + '"/></filter>';
  }

  /* La medalla sola, en un SVG. Sin colores propios: las dos tintas llevan las clases tg-c (color) y tg-t (tinta),
     salvo que se den los colores. `difuso: false` la deja nítida, para tamaños muy pequeños */
  var cuenta = 0;
  function medalla(id, o) {
    o = o || {};
    var filas = o.filas || 15, t = trazos(id, filas, o.lleno), fid = "tg-med" + (++cuenta), difuso = o.difuso !== false;
    var pinta = function (clase, color, d) { return "<path " + (color ? 'fill="' + color + '"' : 'class="' + clase + '"') + ' d="' + d + '"/>'; };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 -52 104 104"' + (o.alto ? ' width="' + o.alto + '" height="' + o.alto + '"' : "") + ' aria-hidden="true" focusable="false">' +
      (difuso ? filtro(fid, filas) + '<g filter="url(#' + fid + ')">' : "<g>") +
      pinta("tg-c", o.color, t.color) + pinta("tg-t", o.tinta, t.tinta) + "</g></svg>";
  }

  return { LOGOS: LOGOS, DIFUSO: DIFUSO, trazos: trazos, filtro: filtro, medalla: medalla, red: red };
});
