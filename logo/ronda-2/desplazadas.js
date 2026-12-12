/* Triglory · segunda ronda de logos: líneas desplazadas
   Un solo campo de líneas paralelas llena el disco; donde las líneas engordan, se desplazan, se doblan o cambian
   de tinta aparece una segunda forma. Las cintas nítidas se dibujan aquí con sus extremos siguiendo el círculo. */
TrigloryRonda.registra("desplazadas", (function () {
  var R = 50, RAD = Math.PI / 180;
  var red = function (v) { return Math.round(v * 100) / 100; };

  /* ---------- Marco girado: u a lo largo de la línea, v a lo ancho ---------- */
  function marco(ang) {
    var c = Math.cos(ang * RAD), s = Math.sin(ang * RAD);
    return {
      xy: function (u, v) { return [u * c - v * s, u * s + v * c]; },
      uv: function (x, y) { return [x * c + y * s, -x * s + y * c]; }
    };
  }
  /* Cuerda de un círculo (centro en el marco girado): v → [u0, u1] o null */
  function cuerda(r, cu, cv) {
    return function (v) { var d = r * r - (v - cv) * (v - cv); if (d <= 0) return null; d = Math.sqrt(d); return [cu - d, cu + d]; };
  }
  /* Intersección de límites */
  function cruce() {
    var f = arguments;
    return function (v) {
      var a = -1e9, b = 1e9;
      for (var i = 0; i < f.length; i++) { var t = f[i](v); if (!t) return null; a = Math.max(a, t[0]); b = Math.min(b, t[1]); }
      return b - a > 0.02 ? [a, b] : null;
    };
  }
  /* Tramo fijo de u */
  function tramo(a, b) { return function () { return [a, b]; }; }
  /* Lo que queda de `fuera` a la izquierda o a la derecha de `hueco` (si la línea no toca el hueco, la izquierda se
     lo queda todo y la derecha nada) */
  function izquierda(fuera, hueco) {
    return function (v) { var t = fuera(v); if (!t) return null; var h = hueco(v); if (!h) return t; return h[0] - t[0] > 0.02 ? [t[0], Math.min(t[1], h[0])] : null; };
  }
  function derecha(fuera, hueco) {
    return function (v) { var t = fuera(v); if (!t) return null; var h = hueco(v); if (!h) return null; return t[1] - h[1] > 0.02 ? [Math.max(t[0], h[1]), t[1]] : null; };
  }
  /* Una cinta entre v = va y v = vb, con los extremos que marque `lim` */
  function cinta(m, lim, va, vb) {
    var n = Math.max(2, Math.ceil((vb - va) / 0.25)), der = [], izq = [], k;
    for (k = 0; k <= n; k++) {
      var v = va + (vb - va) * k / n, t = lim(v);
      if (t) { der.push(m.xy(t[1], v)); izq.push(m.xy(t[0], v)); }
    }
    if (der.length < 2) return "";
    var pts = der.concat(izq.reverse());
    return "M" + pts.map(function (p) { return red(p[0]) + " " + red(p[1]); }).join("L") + "Z";
  }
  /* Centro de la fila j de n en el disco */
  function fila(j, n) { return -R + (j + 0.5) * 2 * R / n; }

  return [
  /* 1 · La referencia principal: rayas en diagonal que engordan de un lado al entrar en un disco interior */
  { id: "des-paso", nombre: "Paso", difuso: false, encima: "color",
    idea: "Rayas en diagonal que engordan con un escalón: el disco interior en color y el canto fino en tinta.",
    dibuja: function (U) {
      var m = marco(-45), n = 9, p = 2 * R / n, fuera = cuerda(R, 0, 0);
      var c0 = m.uv(-11, 11), dentro = cruce(fuera, cuerda(33, c0[0], c0[1]));
      var color = "", tinta = "";
      for (var j = 0; j < n; j++) {
        var v = fila(j, n);
        tinta += cinta(m, fuera, v - 1.9, v + 1.9);
        color += cinta(m, dentro, v - 1.9, v - 1.9 + p * 0.6);
      }
      return { color: color, tinta: tinta };
    } },

  /* 2 · Curva: las calles de una pista se doblan hacia arriba y dejan debajo una loma maciza */
  { id: "des-curva", nombre: "Curva", difuso: false,
    idea: "Las calles se doblan al subir la curva y se aprietan: las calles en color y la loma maciza en tinta.",
    dibuja: function (U) {
      var n = 7, h = 0.6, paso = 1, color = "", j, x;
      /* borde de arriba del disco, borde de abajo y la loma que sube hacia la derecha */
      var arriba = function (x) { return -Math.sqrt(Math.max(0, R * R - x * x)); };
      var loma = function (x) { var a = Math.sqrt(Math.max(0, R * R - x * x)), t = (x + R) / (2 * R); return -a + 2 * a * (0.9 - 0.52 * t * t); };
      var hueco = 2.2;
      for (j = 0; j < n; j++) {
        var sup = [], inf = [];
        for (x = -R; x <= R + 1e-6; x += paso) {
          var y0 = arriba(x), y1 = loma(x) - hueco, alto = y1 - y0;
          if (alto <= 0) continue;
          var e0 = y0 + alto * (j + 0.5 - h / 2) / n, e1 = y0 + alto * (j + 0.5 + h / 2) / n;
          sup.push([x, e0]); inf.push([x, e1]);
        }
        if (sup.length > 1) color += U.poligono(sup.concat(inf.reverse()));
      }
      var masa = [];
      for (x = -R; x <= R + 1e-6; x += paso) masa.push([x, loma(x)]);
      for (x = R; x >= -R - 1e-6; x -= paso) masa.push([x, Math.sqrt(Math.max(0, R * R - x * x))]);
      return { color: color, tinta: U.poligono(masa) };
    } },

  /* 3 · Lente: líneas verticales que se abomban en el centro como una esfera */
  { id: "des-lente", nombre: "Lente", difuso: true,
    idea: "Líneas verticales que se abomban en el centro como una esfera: la lente de tinta y el campo de color.",
    dibuja: function (U) {
      var L = 30, tope = function (t) { return function (x, y) { return Math.abs(x) > R ? 0 : t(x, y); }; };
      /* desvío de cada fila: empuja hacia fuera dentro de la lente */
      var onda = function (u, v) { var q = 1 - (u * u + v * v) / (L * L); return q > 0 ? v * 0.55 * q * q : 0; };
      var dentro = function (x, y) { return x * x + y * y <= 26 * 26; };
      var grueso = function (x, y) { var q = 1 - (x * x + y * y) / (34 * 34); return q > 0 ? 0.55 + 0.45 * q : 0.55; };
      var op = { filas: 11, angulo: 90, lleno: 0.82, grueso: grueso, onda: onda };
      return { color: U.lineas(tope(U.suave(U.y(U.enDisco(R), U.no(dentro)))), op),
        tinta: U.lineas(tope(U.suave(U.y(U.enDisco(R), dentro))), op) };
    } },

  /* 4 · Desfase: dentro de un disco desplazado las líneas saltan media fila y cambian de tinta */
  { id: "des-desfase", nombre: "Desfase", difuso: false,
    idea: "Las líneas saltan media fila dentro de un disco desplazado: el campo en color y el disco en tinta.",
    dibuja: function (U) {
      var m = marco(0), n = 9, p = 2 * R / n, g = p * 0.56, fuera = cuerda(R, 0, 0), hueco = cuerda(29, 13, -9);
      var dentro = cruce(fuera, hueco), izq = izquierda(fuera, hueco), der = derecha(fuera, hueco);
      var color = "", tinta = "";
      for (var j = 0; j < n; j++) {
        var v = fila(j, n);
        color += cinta(m, izq, v - g / 2, v + g / 2) + cinta(m, der, v - g / 2, v + g / 2);
      }
      for (j = -1; j < n; j++) {
        v = fila(j, n) + p / 2;
        tinta += cinta(m, dentro, v - g / 2, v + g / 2);
      }
      return { color: color, tinta: tinta };
    } },

  /* 5 · Banda: una franja en diagonal, como la cinta de una medalla, donde las líneas engordan y pasan a tinta */
  { id: "des-banda", nombre: "Banda", difuso: false,
    idea: "Una banda en diagonal cruza el disco y las líneas engordan al pasar: el campo en color y la banda en tinta.",
    dibuja: function (U) {
      /* franja |nx·u + ny·v| <= w, con el eje subiendo hacia la derecha a 38° */
      var m = marco(0), n = 9, fuera = cuerda(R, 0, 0), nx = Math.sin(38 * RAD), ny = Math.cos(38 * RAD), w = 15;
      var franja = function (v) { var a0 = (-w - ny * v) / nx, a1 = (w - ny * v) / nx; return [Math.min(a0, a1), Math.max(a0, a1)]; };
      var dentro = cruce(fuera, franja), color = "", tinta = "", p = 2 * R / n;
      for (var j = 0; j < n; j++) {
        var v = fila(j, n);
        color += cinta(m, fuera, v - p * 0.2, v + p * 0.2);
        tinta += cinta(m, dentro, v - p * 0.39, v + p * 0.39);
      }
      return { color: color, tinta: tinta };
    } },

  /* 6 · Podio: las líneas engordan con escalón dentro de los tres cajones de un podio */
  { id: "des-podio", nombre: "Podio", difuso: false,
    idea: "Las líneas engordan con un escalón al entrar en el podio: el aire en color y los tres cajones en tinta.",
    dibuja: function (U) {
      var m = marco(0), n = 9, p = 2 * R / n, fuera = cuerda(R, 0, 0), b = 16;
      /* cajones: segundo a la izquierda, primero en el centro, tercero a la derecha (fila desde la que empiezan) */
      var cajones = [[-R, -b, 4], [-b, b, 2], [b, R, 6]], color = "", tinta = "";
      for (var j = 0; j < n; j++) {
        var v = fila(j, n) - p * 0.4;
        color += cinta(m, fuera, v, v + p * 0.3);
        cajones.forEach(function (k) { if (j >= k[2]) tinta += cinta(m, cruce(fuera, tramo(k[0], k[1])), v, v + p * 0.72); });
      }
      return { color: color, tinta: tinta };
    } }
  ];
})());
