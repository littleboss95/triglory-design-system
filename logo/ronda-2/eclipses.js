/* Triglory · segunda ronda de logos: eclipses
   Dos formas redondas dentro de la medalla: una de cada tinta, o una maciza y otra de líneas. Las variantes
   nítidas se trazan con geometría exacta: `relleno()` recorre una región fila a fila, busca sus bordes por
   bisección y devuelve polígonos que siguen las curvas (sin escalones). */
TrigloryRonda.registra("eclipses", (function () {
  var RAD = Math.PI / 180;
  var red = function (v) { return Math.round(v * 100) / 100; };

  /* Tramos de la región `f` en la fila v (coordenadas giradas): [[u0, u1], …] */
  function tramos(f, v, c, s) {
    var ev = function (u) { return !!f(u * c - v * s, u * s + v * c); };
    var corta = function (a, b, va) {
      for (var k = 0; k < 16; k++) { var m = (a + b) / 2; if (ev(m) === va) a = m; else b = m; }
      return (a + b) / 2;
    };
    var out = [], paso = 0.1, dentro = ev(-60), ini = -60, u;
    for (u = -60 + paso; u <= 60 + 1e-9; u += paso) {
      var e = ev(u);
      if (e !== dentro) { var x = corta(u - paso, u, dentro); if (e) ini = x; else out.push([ini, x]); dentro = e; }
    }
    if (dentro) out.push([ini, 60]);
    return out;
  }

  /* Quita puntos alineados de un polígono [[x, y], …] */
  function limpia(p) {
    if (p.length < 4) return p;
    var out = [p[0]];
    for (var i = 1; i < p.length - 1; i++) {
      var a = out[out.length - 1], b = p[i], q = p[i + 1];
      var cr = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
      var l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1;
      if (Math.abs(cr) / l > 0.015) out.push(b);
    }
    out.push(p[p.length - 1]);
    return out;
  }

  /* Rellena exactamente la región `f` dentro de las bandas [[v0, v1], …] de filas giradas `angulo` grados */
  function relleno(f, op) {
    op = op || {};
    var ang = (op.angulo || 0) * RAD, c = Math.cos(ang), s = Math.sin(ang), paso = op.paso || 0.3, d = "";
    var bandas = op.bandas || [[-56, 56]];
    var aXY = function (u, v) { return [u * c - v * s, u * s + v * c]; };
    var cierra = function (piezas) {
      piezas.forEach(function (pz) {
        if (pz.izq.length < 2) return;
        var pts = pz.izq.concat(pz.der.slice().reverse()).map(function (q) { return aXY(q[0], q[1]); });
        pts = limpia(pts);
        d += "M" + pts.map(function (q) { return red(q[0]) + " " + red(q[1]); }).join("L") + "Z";
      });
    };
    var abre = function (lista, v) { return lista.map(function (t) { return { izq: [[t[0], v]], der: [[t[1], v]] }; }); };
    bandas.forEach(function (b) {
      var v0 = b[0], v1 = b[1], n = Math.max(1, Math.ceil((v1 - v0) / paso)), piezas = [], prev = null, vp = v0;
      for (var i = 0; i <= n; i++) {
        var v = v0 + (v1 - v0) * i / n, t = tramos(f, v, c, s);
        if (prev === null) { piezas = abre(t, v); }
        else if (t.length === prev.length) {
          piezas.forEach(function (pz, k) { pz.izq.push([t[k][0], v]); pz.der.push([t[k][1], v]); });
        } else {
          /* Cambia el número de tramos: busca dónde y corta ahí, para que las piezas casi se toquen */
          var a = vp, bb = v, na = prev.length;
          for (var k = 0; k < 18; k++) { var m = (a + bb) / 2; if (tramos(f, m, c, s).length === na) a = m; else bb = m; }
          var ta = tramos(f, a, c, s), tb = tramos(f, bb, c, s);
          if (ta.length === piezas.length) piezas.forEach(function (pz, k) { pz.izq.push([ta[k][0], a]); pz.der.push([ta[k][1], a]); });
          cierra(piezas);
          piezas = abre(tb, bb);
          if (tb.length === t.length) piezas.forEach(function (pz, k) { pz.izq.push([t[k][0], v]); pz.der.push([t[k][1], v]); });
          else { cierra(piezas); piezas = abre(t, v); }
        }
        prev = t; vp = v;
      }
      cierra(piezas);
    });
    return d;
  }

  /* Bandas de una trama recta: `filas` en el diámetro, `lleno` la parte que ocupa cada línea */
  function bandas(filas, lleno, desfase) {
    var p = 100 / filas, g = p * lleno, out = [];
    for (var j = -1; j <= filas; j++) { var v = -50 + (j + 0.5 + (desfase || 0)) * p; out.push([v - g / 2, v + g / 2]); }
    return out;
  }

  return [
  /* 1 · Una luna maciza del color y una trama de tinta que la atraviesa: al entrar en la luna, la línea cambia de tinta */
  { id: "ecl-cruce", nombre: "Cruce", difuso: false,
    idea: "Las líneas de tinta cruzan la luna del color y dentro de ella se vuelven hueco.",
    dibuja: function (U) {
      var D = U.enDisco(50), cx = 13, r = 37, M = U.enDisco(r, cx, 0), Mg = U.enDisco(r + 2.8, cx, 0);
      /* Sin restos de tinta entre la luna y el canto derecho */
      var resto = function (x, y) { return x > cx && Math.abs(y) < r + 2.8; };
      return { color: relleno(M, { bandas: bandas(9, 0.56, 0.5) }),
        tinta: relleno(U.y(D, U.no(Mg), U.no(resto)), { bandas: bandas(9, 0.44) }) };
    } },

  /* 2 · Lentes verticales del color; detrás asoma un disco de tinta, que solo se ve entre lente y lente */
  { id: "ecl-lentes", nombre: "Lentes", difuso: false, encima: "color",
    idea: "Lentes verticales del color y un disco de tinta que asoma entre ellas.",
    dibuja: function (U) {
      var col = 9, p = 100 / col, E = U.enDisco(31, 18, 0);
      var lente = function (x, y) {
        /* Dentro del disco de tinta las lentes adelgazan: allí manda el negativo */
        var w = p * (E(x, y) ? 0.5 : 0.82);
        var k = Math.floor((x + 50) / p), xk = -50 + (k + 0.5) * p;
        if (k < 0 || k >= col) return false;
        var h = Math.sqrt(Math.max(0, 2500 - xk * xk)) + 4; if (Math.abs(y) >= h) return false;
        var q = y / h, ancho = w / 2 * (1 - q * q);
        return Math.abs(x - xk) <= ancho && x * x + y * y <= 2500;
      };
      return { color: relleno(lente, { paso: 0.25 }), tinta: relleno(U.y(U.enDisco(49.6), E), {}) };
    } },

  /* 3 · Una medalla del color encima de tres capas de tinta, como monedas apiladas o capas de impresión */
  { id: "ecl-capas", nombre: "Tres capas", difuso: false,
    idea: "Un disco del color sobre tres cantos de tinta apilados, capa a capa.",
    dibuja: function (U) {
      var D = U.enDisco(50), r = 40.1, c0 = -9.9, sep = 6.6, g = 4.2, capas = [];
      for (var k = 1; k <= 3; k++) capas.push(U.y(U.enDisco(r, 0, c0 + k * sep), U.no(U.enDisco(r, 0, c0 + k * sep - g))));
      return { color: relleno(U.y(D, U.enDisco(r, 0, c0)), {}), tinta: relleno(U.y(D, U.o.apply(null, capas)), { paso: 0.2 }) };
    } },

  /* 4 · Un disco del color con un mordisco que se abre al canto; en el mordisco, una bola de tinta que
     cierra el círculo por fuera */
  { id: "ecl-mordisco", nombre: "Mordisco", difuso: false,
    idea: "Un disco del color mordido por una bola de tinta que completa el canto.",
    dibuja: function (U) {
      var D = U.enDisco(50), cx = 26, cy = 12, rb = 50 - Math.hypot(cx, cy), g = 3.4;
      return { color: relleno(U.y(D, U.no(U.enDisco(rb + g, cx, cy))), {}), tinta: relleno(U.enDisco(rb, cx, cy), {}) };
    } },

  /* 5 · Positivo y negativo: medalla partida en dos y un disco central con las tintas cambiadas */
  { id: "ecl-mitades", nombre: "Mitades", difuso: false,
    idea: "Medalla partida en color y tinta con un disco central que invierte las dos mitades.",
    dibuja: function (U) {
      var D = U.enDisco(50), r = 23, g = 1.5, C = U.enDisco(r), Cg = U.enDisco(r + 2 * g);
      var izq = function (x) { return x < -g; }, der = function (x) { return x > g; };
      var color = U.o(U.y(D, U.no(Cg), izq), U.y(C, der)), tinta = U.o(U.y(D, U.no(Cg), der), U.y(C, izq));
      return { color: relleno(color, {}), tinta: relleno(tinta, {}) };
    } },

  /* 6 · Dos discos de trama suave que se solapan: en el solape las líneas adelgazan y se alternan las dos tintas */
  { id: "ecl-solape", nombre: "Solape", difuso: true,
    idea: "Dos lunas de trama, la del color y la de tinta, que se cruzan en un solape de líneas alternas.",
    dibuja: function (U) {
      var D = U.enDisco(50), A = U.y(D, U.enDisco(50, -30, 0)), B = U.y(D, U.enDisco(50, 30, 0));
      var sA = U.suave(A, 3.4), sB = U.suave(B, 3.4), sAB = U.suave(U.y(A, B), 4);
      var tono = function (s) { return function (x, y) { return Math.abs(y) > 50 ? 0 : s(x, y) * (1 - 0.55 * sAB(x, y)); }; };
      return { color: U.lineas(tono(sA), { filas: 11, lleno: 0.72, realce: 1, angulo: -30 }),
        tinta: U.lineas(tono(sB), { filas: 11, lleno: 0.72, desfase: 0.5, realce: 1, angulo: -30 }) };
    } }
  ];
})());
