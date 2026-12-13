/* Triglory · tramas de impresión
   Dibuja en lienzos las tramas de css/trama.css. Cada <canvas class="trama"> dice qué quiere con dos datos:
   - data-trama: "lineas" (líneas horizontales que engordan con el tono), "puntos" (retícula al tresbolillo)
     o "canto" (los bordes del recuadro que lo contiene, deshechos en puntos).
   - data-fuente: de dónde sale el tono. Un mapa de tramas/datos.js o una función de las de abajo.
   Además admite data-filas (líneas) y data-paso (puntos).
   El color es el `color` CSS del lienzo. Se repinta al cambiar el tamaño o la versión de color.
   Con data-ahora en su <script> (puesto justo después de los lienzos) pinta en el acto los que ya están en la
   página, sin esperar al final: así la placa del hero sale con su trama desde el primer pintado. El guion de
   siempre, al final, se encarga del resto y deja en paz los que ya vigila otro. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var mapas = {}, ahora = doc.currentScript && doc.currentScript.hasAttribute("data-ahora");

  /* Mapa de grises (base64, 1 byte por punto) con lectura bilineal: u, v de 0 a 1 */
  function mapa(k) {
    if (mapas[k]) return mapas[k];
    var d = (window.TrigloryTramas || {})[k];
    if (!d) return null;
    var bin = atob(d.d), v = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) v[i] = bin.charCodeAt(i);
    var w = d.w, h = d.h;
    return (mapas[k] = function (u, t) {
      var x = Math.max(0, Math.min(w - 1.001, u * (w - 1))), y = Math.max(0, Math.min(h - 1.001, t * (h - 1)));
      var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i0 = y0 * w + x0;
      return ((v[i0] * (1 - fx) + v[i0 + 1] * fx) * (1 - fy) + (v[i0 + w] * (1 - fx) + v[i0 + w + 1] * fx) * fy) / 255;
    });
  }
  /* Tonos sin imagen */
  var FUNCION = {
    /* Placa del hero: casi nada detrás de la medalla (centro de la parte alta) y más tono hacia los bordes */
    foco: function (u, v, aspecto, w, h) {
      var dx = (u - 0.5) * aspecto * 1.9, dy = (v - 0.3) * 1.5;
      /* Se apaga antes de llegar al borde, que se deshace en puntos (el canto): ahí la placa va lisa */
      var borde = Math.min(u * w, (1 - u) * w, v * h, (1 - v) * h);
      return (0.02 + 0.5 * Math.pow(Math.min(1, Math.sqrt(dx * dx + dy * dy)), 2.2)) * Math.max(0, Math.min(1, (borde - 38) / 44));
    }
  };

  /* Canto: los bordes del recuadro se funden con la página en una trama de puntos al tresbolillo. El fundido
     empieza `dentro` px antes del borde, donde los puntos se tocan y lo llenan todo, y acaba `fuera` px más allá
     (menos si no hay sitio: el borde de la pantalla o la columna de al lado). El radio baja en línea recta, así
     que el tono cae despacio al final. */
  var CANTO = { paso: 10, dentro: 30, fuera: 46, lleno: 0.62 };
  function pintaCanto(c, x, w, h) {
    var caja = c.parentNode.getBoundingClientRect(), r = c.getBoundingClientRect();
    var bx = caja.left - r.left, by = caja.top - r.top, bw = caja.width, bh = caja.height;
    var k = CANTO, fila = k.paso * 0.866;
    var ix = bx + k.dentro, iy = by + k.dentro, iw = bw - 2 * k.dentro, ih = bh - 2 * k.dentro;
    if (iw <= 0 || ih <= 0) return false;
    /* Sitio por fuera a cada lado */
    var vecino = c.parentNode.previousElementSibling, vr = vecino && vecino.getBoundingClientRect();
    var izq = vr && vr.right <= caja.left + 1 && vr.bottom > caja.top ? caja.left - vr.right - 4 : caja.left;
    var der = root.clientWidth - caja.right;
    var largo = function (sitio) { return k.dentro + Math.max(10, Math.min(k.fuera, sitio)); };
    var lI = largo(izq), lD = largo(der), lV = largo(k.fuera);
    var puntos = new Path2D(), j, i;
    for (j = 0; j * fila < h + fila; j++) {
      var py = j * fila, dy = py < iy ? (iy - py) / lV : py > iy + ih ? (py - iy - ih) / lV : 0;
      for (i = 0; i * k.paso < w + k.paso; i++) {
        var px = i * k.paso + (j % 2 ? k.paso / 2 : 0);
        var dx = px < ix ? (ix - px) / lI : px > ix + iw ? (px - ix - iw) / lD : 0;
        if (!dx && !dy && px > ix + k.paso && px < ix + iw - k.paso && py > iy + k.paso && py < iy + ih - k.paso) continue;
        var radio = k.paso * k.lleno * (1 - Math.sqrt(dx * dx + dy * dy));
        if (radio < 0.55) continue;
        puntos.moveTo(px + radio, py);
        puntos.arc(px, py, radio, 0, 6.2832);
      }
    }
    var st = getComputedStyle(c);
    /* Por dentro: el color de la página tapa el marco del recuadro y los puntos lo agujerean */
    x.fillStyle = st.getPropertyValue("--papel").trim() || "#fff";
    x.beginPath();
    x.rect(bx - 1, by - 1, bw + 2, bh + 2);
    x.rect(ix, iy, iw, ih);
    x.fill("evenodd");
    x.globalCompositeOperation = "destination-out";
    x.fillStyle = "#000";
    x.fill(puntos);
    x.globalCompositeOperation = "source-over";
    /* Por fuera: los puntos, del color del recuadro. Entran un píxel en él para que no quede una raya clara
       en el filo cuando el recuadro no cae en un píxel entero */
    x.save();
    x.beginPath();
    x.rect(0, 0, w, h);
    x.rect(bx + 1, by + 1, bw - 2, bh - 2);
    x.clip("evenodd");
    x.fillStyle = st.color;
    x.fill(puntos);
    x.restore();
    c.parentNode.classList.add("con-canto");
    return true;
  }

  function pinta(c) {
    var r = c.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h) return;
    var canto = c.getAttribute("data-trama") === "canto";
    var k = c.getAttribute("data-fuente"), tono = FUNCION[k] || mapa(k);
    if (!tono && !canto) return;
    var pr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(w * pr);
    c.height = Math.round(h * pr);
    var x = c.getContext("2d");
    x.setTransform(pr, 0, 0, pr, 0, 0);
    x.clearRect(0, 0, w, h);
    x.fillStyle = getComputedStyle(c).color;
    var aspecto = w / h, i, j, t;

    if (canto) {
      if (!pintaCanto(c, x, w, h)) return;
    } else if (c.getAttribute("data-trama") === "lineas") {
      /* Cada fila es una cinta: se recorre de izquierda a derecha y se rellena entre el borde de arriba y el de abajo */
      var filas = Number(c.getAttribute("data-filas")) || Math.max(16, Math.round(h / 6.5)), paso = h / filas;
      for (j = 0; j < filas; j++) {
        var y = (j + 0.5) * paso, tramo = [];
        var cierra = function () {
          if (tramo.length > 1) {
            x.beginPath();
            x.moveTo(tramo[0][0] - 1.5, y);
            for (var a = 0; a < tramo.length; a++) x.lineTo(tramo[a][0], y - tramo[a][1] / 2);
            x.lineTo(tramo[tramo.length - 1][0] + 1.5, y);
            for (var b = tramo.length - 1; b >= 0; b--) x.lineTo(tramo[b][0], y + tramo[b][1] / 2);
            x.closePath();
            x.fill();
          }
          tramo = [];
        };
        for (i = 0; i <= w; i += 1.5) {
          t = tono(i / w, y / h, aspecto, w, h) * paso * 0.93;
          if (t > 0.45) tramo.push([i, t]); else cierra();
        }
        cierra();
      }
    } else {
      var p = Number(c.getAttribute("data-paso")) || 13, alto = p * 0.866;
      x.beginPath();
      for (j = 0; j * alto < h + p; j++) {
        for (i = 0; i * p < w + p; i++) {
          var px = i * p + (j % 2 ? p / 2 : 0), py = j * alto;
          t = tono(px / w, py / h, aspecto, w, h);
          var radio = p * 0.5 * Math.sqrt(Math.max(0, t));
          if (radio < 0.45) continue;
          x.moveTo(px + radio, py);
          x.arc(px, py, radio, 0, 6.2832);
        }
      }
      x.fill();
    }
    c.setAttribute("data-pintada", w + "x" + h);
  }

  function arranca() {
    var lienzos = Array.prototype.slice.call(doc.querySelectorAll("canvas.trama[data-trama]:not([data-vigilada])"));
    if (!lienzos.length) return;
    lienzos.forEach(function (c) { c.setAttribute("data-vigilada", ""); });
    var pendiente = 0;
    var todos = function () { pendiente = 0; lienzos.forEach(pinta); };
    var pide = function () { if (!pendiente) pendiente = requestAnimationFrame(todos); };
    if (window.ResizeObserver) { var ro = new ResizeObserver(pide); lienzos.forEach(function (c) { ro.observe(c); }); }
    else window.addEventListener("resize", pide);
    new MutationObserver(pide).observe(root, { attributes: true, attributeFilter: ["data-accent", "data-theme"] });
    todos();
  }
  if (doc.readyState === "loading" && !ahora) doc.addEventListener("DOMContentLoaded", arranca); else arranca();
})();
