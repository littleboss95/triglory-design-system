/* Triglory · segunda ronda de logos: utilidades
   Cada variante de la ronda es una medalla circular a dos tintas, dibujada con dos trazados (el atributo `d` de
   un <path>): `color`, la tinta del evento, y `tinta`, la del texto. Unidades: el disco mide 100 de diámetro y
   está centrado en (0, 0); x crece a la derecha e y hacia abajo. Los trazados se rellenan con la regla «nonzero».

   Un archivo por territorio se apunta así:
     TrigloryRonda.registra("soles", [
       { id: "sol-naciente", nombre: "Sol naciente", idea: "Una frase", difuso: false,
         dibuja: function (U) { return { color: "M…Z", tinta: "M…Z" }; } }
     ]);
   `difuso: true` pide el desenfoque suave del logo actual; `encima: "color"` pinta el color sobre la tinta
   (de serie la tinta va encima).

   No toca la página: sirve en el navegador (window.TrigloryRonda) y en Node (require). */
(function (raiz, fabrica) {
  var m = fabrica();
  if (typeof module === "object" && module.exports) module.exports = m; else raiz.TrigloryRonda = m;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var red = function (v) { return Math.round(v * 100) / 100; };
  var RAD = Math.PI / 180;

  /* ---------- Formas: devuelven un trozo de `d` ---------- */
  /* Círculo. `hueco: true` lo traza al revés, para restarlo de la forma que lo contiene */
  function disco(r, cx, cy, hueco) {
    cx = cx || 0; cy = cy || 0;
    var s = hueco ? 0 : 1;
    return "M" + red(cx - r) + " " + red(cy) + "A" + red(r) + " " + red(r) + " 0 1 " + s + " " + red(cx + r) + " " + red(cy) +
      "A" + red(r) + " " + red(r) + " 0 1 " + s + " " + red(cx - r) + " " + red(cy) + "Z";
  }
  /* Aro entre dos radios */
  function anillo(r1, r2, cx, cy) { return disco(Math.max(r1, r2), cx, cy) + disco(Math.min(r1, r2), cx, cy, true); }
  /* Sector de aro entre dos radios y dos ángulos, en grados: 0 mira a la derecha y crece en el sentido del reloj.
     Con r1 = 0 es una cuña */
  function sector(r1, r2, a0, a1, cx, cy) {
    cx = cx || 0; cy = cy || 0;
    var p = function (r, a) { return red(cx + r * Math.cos(a * RAD)) + " " + red(cy + r * Math.sin(a * RAD)); };
    var largo = Math.abs(a1 - a0) > 180 ? 1 : 0;
    var d = "M" + p(r2, a0) + "A" + red(r2) + " " + red(r2) + " 0 " + largo + " 1 " + p(r2, a1);
    if (r1 > 0) d += "L" + p(r1, a1) + "A" + red(r1) + " " + red(r1) + " 0 " + largo + " 0 " + p(r1, a0);
    else d += "L" + red(cx) + " " + red(cy);
    return d + "Z";
  }
  /* Polígono a partir de [[x, y], …] */
  function poligono(pts) { return "M" + pts.map(function (p) { return red(p[0]) + " " + red(p[1]); }).join("L") + "Z"; }

  /* ---------- Regiones: funciones (x, y) → verdadero o falso ---------- */
  function enDisco(r, cx, cy) { cx = cx || 0; cy = cy || 0; return function (x, y) { return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r; }; }
  function enAnillo(r1, r2, cx, cy) { var a = enDisco(Math.max(r1, r2), cx, cy), b = enDisco(Math.min(r1, r2), cx, cy); return function (x, y) { return a(x, y) && !b(x, y); }; }
  function y() { var f = arguments; return function (px, py) { for (var i = 0; i < f.length; i++) if (!f[i](px, py)) return false; return true; }; }
  function o() { var f = arguments; return function (px, py) { for (var i = 0; i < f.length; i++) if (f[i](px, py)) return true; return false; }; }
  function no(f) { return function (px, py) { return !f(px, py); }; }

  /* Región con el borde suavizado: devuelve un tono (x, y) → 0..1. Con lineas() las cintas adelgazan hacia
     el borde y acaban en punta, como en el logo actual. `radio`: cuánto se difumina, en unidades */
  function suave(dentro, radio) {
    var dx = 0.5, x0 = -64, lado = 128, N = Math.round(lado / dx) + 1;
    var a = new Float32Array(N * N), b = new Float32Array(N * N), i, j, r = Math.max(1, Math.round((radio || 3.4) / dx)), n = 2 * r + 1;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) if (dentro(x0 + i * dx, x0 + j * dx)) a[j * N + i] = 1;
    var pasada = function (og, de, salto, linea) {
      for (var q = 0; q < N; q++) {
        var base = q * linea, suma = 0, k;
        for (k = -r; k < N + r; k++) {
          if (k + r < N) suma += og[base + (k + r) * salto];
          if (k - r - 1 >= 0) suma -= og[base + (k - r - 1) * salto];
          if (k >= 0 && k < N) de[base + k * salto] = suma / n;
        }
      }
    };
    pasada(a, b, 1, N); pasada(b, a, 1, N);
    pasada(a, b, N, 1); pasada(b, a, N, 1);
    return function (x, yy) {
      var fx = (x - x0) / dx, fy = (yy - x0) / dx;
      if (fx < 0 || fy < 0 || fx >= N - 1 || fy >= N - 1) return 0;
      var i0 = fx | 0, j0 = fy | 0, u = fx - i0, v = fy - j0, k = j0 * N + i0;
      return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + N] * (1 - u) + a[k + N + 1] * u) * v;
    };
  }

  /* ---------- Trama de líneas ----------
     Recorre filas paralelas y en cada punto pregunta a `tono(x, y)` cuánto hay (0..1, o verdadero/falso):
     ese es el grueso de la línea. Devuelve el `d` de todas las cintas.
       filas    cuántas caben en el diámetro (de serie 13)
       angulo   inclinación en grados: 0 horizontales, 90 verticales, 45 bajan hacia la derecha, -45 suben
       lleno    parte de la fila que ocupa la línea con todo el tono (0..1; de serie 0.66)
       desfase  desplaza las filas, en partes de fila (0.5 las pone entre las de otra trama igual)
       punta    acaban en punta (de serie) o en corte recto (false)
       minimo   por debajo de esta parte del grueso no se dibuja (de serie 0.14)
       realce   multiplica el tono antes de recortarlo a 1 (de serie 1.25; con regiones nítidas da igual)
       grueso   función (x, y) → 0..1 que multiplica el grueso, para engordar o adelgazar líneas a voluntad
       onda     función (u, v) → desvío de la fila en unidades, para líneas curvas (u a lo largo, v la fila) */
  function lineas(tono, op) {
    op = op || {};
    var filas = op.filas || 13, ang = (op.angulo || 0) * RAD, lleno = op.lleno == null ? 0.66 : op.lleno;
    var minimo = op.minimo == null ? 0.14 : op.minimo, realce = op.realce == null ? 1.25 : op.realce, punta = op.punta !== false;
    var R = 50, dx = 0.5, margen = 14, paso = 2 * R / filas, g = paso * lleno, c = Math.cos(ang), s = Math.sin(ang), d = "";
    var pt = function (u, v) { return red(u * c - v * s) + " " + red(u * s + v * c); };
    var extra = Math.ceil(margen / paso), j, u;
    for (j = -extra; j < filas + extra; j++) {
      var v0 = -R + (j + 0.5 + (op.desfase || 0)) * paso, tramo = [];
      var cierra = function () {
        if (tramo.length > 1) {
          var p = simplifica(tramo), k, n = p.length - 1;
          d += punta ? "M" + pt(p[0][0] - dx, p[0][2]) + "L" + pt(p[0][0], p[0][2] - p[0][1] / 2) : "M" + pt(p[0][0], p[0][2] - p[0][1] / 2);
          for (k = 1; k <= n; k++) d += "L" + pt(p[k][0], p[k][2] - p[k][1] / 2);
          if (punta) d += "L" + pt(p[n][0] + dx, p[n][2]);
          for (k = n; k >= 0; k--) d += "L" + pt(p[k][0], p[k][2] + p[k][1] / 2);
          d += "Z";
        }
        tramo = [];
      };
      for (u = -R - margen; u <= R + margen; u += dx) {
        var v = v0 + (op.onda ? op.onda(u, v0) : 0), x = u * c - v * s, yy = u * s + v * c;
        var t = tono(x, yy);
        t = g * Math.min(1, Math.max(0, t === true ? 1 : t || 0) * realce) * (op.grueso ? Math.max(0, Math.min(1, op.grueso(x, yy))) : 1);
        if (t > g * minimo) tramo.push([u, t, v]); else cierra();
      }
      cierra();
    }
    return d;
  }
  /* Quita los puntos que no cambian el contorno: cada punto es [u, grueso, v] */
  function simplifica(p) {
    if (p.length < 3) return p;
    var out = [p[0]], k = 0;
    for (var i = 2; i < p.length; i++) {
      var a = p[k], b = p[i], bien = true;
      for (var m = k + 1; m < i; m++) {
        var f = (p[m][0] - a[0]) / (b[0] - a[0]);
        if (Math.abs(a[1] + (b[1] - a[1]) * f - p[m][1]) > 0.03 || Math.abs(a[2] + (b[2] - a[2]) * f - p[m][2]) > 0.03) { bien = false; break; }
      }
      if (!bien) { out.push(p[i - 1]); k = i - 1; }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  var U = { red: red, disco: disco, anillo: anillo, sector: sector, poligono: poligono,
    enDisco: enDisco, enAnillo: enAnillo, y: y, o: o, no: no, suave: suave, lineas: lineas };

  /* ---------- Registro ---------- */
  var variantes = [];
  function registra(territorio, lista) {
    lista.forEach(function (v) {
      variantes.push({ territorio: territorio, id: v.id, nombre: v.nombre, idea: v.idea || "", difuso: !!v.difuso, encima: v.encima || "tinta", dibuja: v.dibuja });
    });
  }
  /* Los dos trazados de una variante (se calculan una vez) */
  var cache = {};
  function trazos(id) {
    if (cache[id]) return cache[id];
    var v = variantes.filter(function (x) { return x.id === id; })[0];
    if (!v) throw new Error("No hay ninguna variante «" + id + "»");
    var t = v.dibuja(U) || {};
    return (cache[id] = { color: t.color || "", tinta: t.tinta || "" });
  }
  /* La medalla en un SVG. Sin colores propios: clases tg-c (color) y tg-t (tinta), salvo que se den */
  var cuenta = 0;
  function medalla(id, o) {
    o = o || {};
    var v = variantes.filter(function (x) { return x.id === id; })[0], t = trazos(id), fid = "tg-r2-" + (++cuenta);
    var pinta = function (clase, color, d) { return d ? "<path " + (color ? 'fill="' + color + '"' : 'class="' + clase + '"') + ' d="' + d + '"/>' : ""; };
    var c = pinta("tg-c", o.color, t.color), k = pinta("tg-t", o.tinta, t.tinta);
    var difuso = v.difuso && o.difuso !== false;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-52 -52 104 104"' + (o.alto ? ' width="' + o.alto + '" height="' + o.alto + '"' : "") + ' aria-hidden="true" focusable="false">' +
      (difuso ? '<filter id="' + fid + '" filterUnits="userSpaceOnUse" x="-64" y="-64" width="128" height="128" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0.7"/></filter><g filter="url(#' + fid + ')">' : "<g>") +
      (v.encima === "color" ? k + c : c + k) + "</g></svg>";
  }

  return { U: U, variantes: variantes, registra: registra, trazos: trazos, medalla: medalla };
});
