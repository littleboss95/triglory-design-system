/* Triglory · segunda ronda de logos: tres
   El tres dentro de la medalla sin dibujar la cifra: un podio, tres lunas, tres óvalos que se deshacen, tres aspas,
   tres ondas y tres calles. Las formas nítidas se calculan como regiones (x, y) → sí o no y se convierten en
   contornos exactos con `contorno`, una pasada de cuadrados en marcha con los bordes afinados por bisección. */
TrigloryRonda.registra("tres", (function () {
  "use strict";
  var r2 = function (v) { return Math.round(v * 100) / 100; };

  /* Contorno de una región: cuadrícula de 0,5, bordes afinados por bisección y puntos sobrantes fuera.
     Los huecos salen con el giro contrario, así que la regla «nonzero» los respeta */
  function contorno(dentro, paso) {
    var h = paso || 0.5, x0 = -57, n = Math.round(114 / h) + 1, i, j, v = new Uint8Array(n * n);
    var X = function (k) { return x0 + k * h; };
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) v[j * n + i] = dentro(X(i), X(j)) ? 1 : 0;
    var V = function (a, b) { return v[b * n + a]; };
    /* Punto del borde sobre la arista entre dos nudos, uno dentro y otro fuera */
    var corte = function (ax, ay, bx, by) {
      var pa = [X(ax), X(ay)], pb = [X(bx), X(by)], ina = V(ax, ay), k;
      for (k = 0; k < 12; k++) {
        var m = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2];
        if ((dentro(m[0], m[1]) ? 1 : 0) === ina) pa = m; else pb = m;
      }
      return [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2];
    };
    var seg = {}, pts = {};
    var arista = function (tipo, a, b) {
      var k = tipo + a + "," + b;
      if (!pts[k]) pts[k] = tipo === "h" ? corte(a, b, a + 1, b) : corte(a, b, a, b + 1);
      return k;
    };
    for (j = 0; j < n - 1; j++) for (i = 0; i < n - 1; i++) {
      var c = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)];
      if (c[0] === c[1] && c[1] === c[2] && c[2] === c[3]) continue;
      /* Aristas recorriendo la celda en el sentido del reloj: arriba, derecha, abajo, izquierda */
      var ar = [["h", i, j], ["v", i + 1, j], ["h", i, j + 1], ["v", i, j]];
      var entra = [], sale = [];
      for (var e = 0; e < 4; e++) {
        var p = c[e], q = c[(e + 1) % 4];
        if (!p && q) entra.push(e); else if (p && !q) sale.push(e);
      }
      entra.forEach(function (ei) {
        var k = 1; while (sale.indexOf((ei + k) % 4) < 0) k++;
        var eo = (ei + k) % 4;
        var ka = arista(ar[ei][0], ar[ei][1], ar[ei][2]), kb = arista(ar[eo][0], ar[eo][1], ar[eo][2]);
        seg[ka] = kb;
      });
    }
    var d = "", hecho = {};
    Object.keys(seg).forEach(function (k0) {
      if (hecho[k0]) return;
      var lazo = [], k = k0;
      while (k && !hecho[k]) { hecho[k] = 1; lazo.push(pts[k]); k = seg[k]; }
      if (lazo.length < 3) return;
      var s = simplificaLazo(lazo, 0.05);
      d += "M" + s.map(function (p) { return r2(p[0]) + " " + r2(p[1]); }).join("L") + "Z";
    });
    return d;
  }
  function dp(p, tol) {
    if (p.length < 3) return p.slice();
    var a = p[0], b = p[p.length - 1], mx = -1, im = 0, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-9;
    for (var i = 1; i < p.length - 1; i++) {
      var dd = Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / L;
      if (dd > mx) { mx = dd; im = i; }
    }
    if (mx <= tol) return [a, b];
    var l = dp(p.slice(0, im + 1), tol), r = dp(p.slice(im), tol);
    return l.slice(0, -1).concat(r);
  }
  function simplificaLazo(p, tol) {
    var m = Math.floor(p.length / 2);
    var a = dp(p.slice(0, m + 1), tol), b = dp(p.slice(m).concat([p[0]]), tol);
    return a.slice(0, -1).concat(b.slice(0, -1));
  }

  var enDisco = function (r, cx, cy) { cx = cx || 0; cy = cy || 0; return function (x, y) { return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r; }; };
  var enElipse = function (cx, cy, rx, ry) { return function (x, y) { var a = (x - cx) / rx, b = (y - cy) / ry; return a * a + b * b <= 1; }; };
  var D = enDisco(50);

  return [
  /* 1 · Podio: tres columnas; la del centro llega arriba del todo, las otras se deshacen en capas */
  { id: "tres-podio", nombre: "Podio", difuso: false,
    idea: "Tres columnas de podio dentro del disco: la del ganador en color y las otras dos de tinta subiendo por capas.",
    dibuja: function (U) {
      var p = 100 / 11, lleno = 0.58, medio = 15.6, hueco = 2.6;
      var raya = function (y) { var f = (y + 50) / p; return f - Math.floor(f) < lleno; };
      var tope = { izq: -50 + 4 * p, der: -50 + 7 * p };
      var tinta = function (x, y) {
        if (!D(x, y)) return false;
        if (x <= -medio - hueco) return y >= tope.izq || raya(y);
        if (x >= medio + hueco) return y >= tope.der || raya(y);
        return false;
      };
      return { color: contorno(function (x, y) { return D(x, y) && Math.abs(x) <= medio; }), tinta: contorno(tinta) };
    } },

  /* 2 · Tres lunas: dos lunas de tinta y un disco del color, encajados y ladeados hacia abajo a la izquierda */
  { id: "tres-lunas", nombre: "Tres lunas", difuso: false,
    idea: "Tres círculos encajados que dejan dos lunas de tinta y un núcleo del color, el primero.",
    dibuja: function (U) {
      /* Cada círculo toca casi el borde del anterior por abajo a la izquierda y deja una luna gruesa arriba a la derecha */
      var ux = -Math.SQRT1_2, uy = Math.SQRT1_2, fino = 2.6, grueso = 20, hueco = 2.8, k;
      var circ = [[0, 0, 50]];
      for (k = 0; k < 2; k++) {
        var c = circ[circ.length - 1], cc = c[0] / ux; /* desplazamiento a lo largo de u */
        /* círculo interior de la luna */
        var a = cc - c[2] + fino, b = cc + c[2] - grueso, ri = (b - a) / 2, ci = (a + b) / 2;
        circ.push([ci * ux, ci * uy, ri]);
        circ.push([ci * ux, ci * uy, ri - hueco]);
      }
      var tinta = U.disco(50) + U.disco(circ[1][2], circ[1][0], circ[1][1], true) +
        U.disco(circ[2][2], circ[2][0], circ[2][1]) + U.disco(circ[3][2], circ[3][0], circ[3][1], true);
      return { color: U.disco(circ[4][2], circ[4][0], circ[4][1]), tinta: tinta };
    } },

  /* 3 · Tres óvalos en fila: el primero macizo, el segundo en rayas gruesas y el tercero en rayas finas */
  { id: "tres-ovalos", nombre: "Primero, segundo", difuso: false,
    idea: "Tres óvalos en fila que se deshacen en rayas: el primero macizo en color y los otros dos de tinta.",
    dibuja: function (U) {
      var E1 = enElipse(-18, 0, 32, 50), E2 = enElipse(10, 0, 24, 44), E3 = enElipse(32, 0, 18, 37);
      var E2g = enElipse(10, 0, 26.8, 46.8), E3g = enElipse(32, 0, 20.8, 39.8), p = 100 / 10;
      var raya = function (y, lleno) { var f = (y + 50) / p; f -= Math.floor(f); return f > (1 - lleno) / 2 && f < (1 + lleno) / 2; };
      return {
        color: contorno(function (x, y) { return D(x, y) && E1(x, y) && !E2g(x, y); }),
        tinta: contorno(function (x, y) {
          if (!D(x, y)) return false;
          if (E3(x, y)) return raya(y, 0.36);
          return E2(x, y) && !E3g(x, y) && raya(y, 0.66);
        })
      };
    } },

  /* 4 · Tres aspas: el disco partido en tres aspas curvas que giran; una del color */
  { id: "tres-aspas", nombre: "Tres aspas", difuso: false,
    idea: "El disco partido en tres aspas que giran: el oro en color, la plata en tinta maciza y el bronce en rayas de tinta.",
    dibuja: function (U) {
      var giro = 95, hueco = 3.8;
      var aspa = function (x, y) {
        var r = Math.hypot(x, y);
        if (r > 50 || r < 2.5) return -1;
        var t = Math.atan2(y, x) * 180 / Math.PI - 90 - giro * r / 50;
        t = ((t % 360) + 360) % 360;
        var k = Math.floor(t / 120), resto = t - k * 120;
        var borde = Math.min(resto, 120 - resto) * Math.PI / 180 * r;
        return borde < hueco / 2 ? -1 : k;
      };
      /* La tercera aspa, la del bronce, va en rayas: así las dos de tinta no se funden en una */
      var p = 100 / 11, raya = function (y) { var f = (50 - y) / p; return f - Math.floor(f) < 0.56; };
      return { color: contorno(function (x, y) { return aspa(x, y) === 0; }),
        tinta: contorno(function (x, y) { var k = aspa(x, y); return k === 1 || (k === 2 && raya(y)); }) };
    } },

  /* 5 · Tres ondas: nueve líneas onduladas en trama suave, agrupadas de tres en tres; las de en medio, del color */
  { id: "tres-ondas", nombre: "Tres ondas", difuso: true,
    idea: "Nueve líneas onduladas en tres grupos: el del centro en color y los otros dos de tinta.",
    dibuja: function (U) {
      var filas = 9, p = 100 / filas;
      var onda = function (u, v) { return 4.2 * Math.sin(u * Math.PI / 30 + v * 0.05); };
      var base = U.suave(D, 3.4);
      var fila = function (x, y) {
        /* busca la fila cuyo centro ondulado queda más cerca */
        var mejor = -1, dm = 1e9;
        for (var j = 0; j < filas; j++) { var v0 = -50 + (j + 0.5) * p, dd = Math.abs(y - (v0 + onda(x, v0))); if (dd < dm) { dm = dd; mejor = j; } }
        return mejor;
      };
      var op = { filas: filas, lleno: 0.62, onda: onda, minimo: 0.3 };
      var tono = function (quiero) { return function (x, y) { if (Math.abs(y) > 52) return 0; var f = fila(x, y); return quiero(f) ? base(x, y) : 0; }; };
      return { color: U.lineas(tono(function (f) { return f >= 3 && f <= 5; }), op),
        tinta: U.lineas(tono(function (f) { return f < 3 || f > 5; }), op) };
    } },

  /* 6 · Tres calles: tres calles curvas de tinta, como la curva de una pista, que desembocan en el color */
  { id: "tres-calles", nombre: "Tres calles", difuso: false,
    idea: "Tres calles curvas de tinta, como la curva de una pista, que desembocan en el disco del color.",
    dibuja: function (U) {
      var Q = [-60, 62], hueco = 3.4, ancho = 14.5;
      var dist = function (x, y) { return Math.hypot(x - Q[0], y - Q[1]); };
      var d0 = Math.hypot(Q[0], Q[1]) - 50;
      var cortes = [d0 + ancho + 4, d0 + 2 * ancho + 4 + hueco, d0 + 3 * ancho + 4 + 2 * hueco];
      return {
        color: contorno(function (x, y) { return D(x, y) && dist(x, y) >= cortes[2] + hueco; }),
        tinta: contorno(function (x, y) {
          if (!D(x, y)) return false;
          var d = dist(x, y);
          return d < cortes[0] || (d >= cortes[0] + hueco && d < cortes[1]) || (d >= cortes[1] + hueco && d < cortes[2]);
        })
      };
    } }
];
})());
