/* Triglory · Bruma, la entrada
   Mueve la entrada en Bruma de css/bruma.css: el color ocupa una superficie desde el punto pulsado, con el
   frente en puntos, y al deshacerlo se recoge hacia ese mismo punto.

     TrigloryBruma.entra(el, cambio, opciones)   el estado nuevo aparece desde el punto pulsado
     TrigloryBruma.sale(el, cambio, opciones)    el estado de antes se recoge hacia el punto pulsado

   - el: la superficie que cambia (una tarjeta).
   - cambio: la función que la cambia de estado (poner o quitar una clase). Se llama una vez, en el acto.
   - opciones.origen: el evento del clic, o { x, y } en coordenadas de la ventana. Sin él, el centro de `el`.
     Con el teclado (un clic sin posición) sale del centro de lo que se pulsó.
   - opciones.clase: clases para el recuadro que envuelve la copia, cuando el aspecto de `el` depende de un
     padre (la base de la tarjeta ancha se pinta según las clases de su tarjeta).
   - opciones.marco: dónde se cuelga la copia. De serie, el padre de `el`, que hace de marco mientras dura.
     Si quien cambia de clase es un padre de `el`, el marco tiene que estar fuera de ese padre (o la copia
     tomaría también el estado nuevo) y `clase` le devuelve a la copia el contexto de antes.

   Cómo va: antes de cambiar nada se copia `el` tal como está. Después del cambio, la copia tapa la superficie
   nueva y una máscara la va quitando (entra) o es la copia la que se recoge (sale). No toca `el`.
   Lo que tarda sale de --bruma-entra y --bruma-sale (tokens/tokens.css), leídos en `el`.
   Con prefers-reduced-motion, o sin máscaras, solo se hace el cambio. Sin mask-composite el frente es un
   círculo limpio y va algo más rápido, porque no tiene que recorrer el frente de puntos. */
(function () {
  "use strict";
  var doc = document;
  var quieto = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var css = window.CSS && CSS.supports ? CSS : null;
  var conMascara = !!css && (css.supports("mask-image", "radial-gradient(#000, transparent)") || css.supports("-webkit-mask-image", "radial-gradient(#000, transparent)"));
  var conPuntos = !!css && css.supports("mask-composite", "intersect");
  var PASO = 11, FRENTE = 104;          /* la retícula y el ancho del frente de puntos: los de css/bruma.css */
  var ENTRA = 933, SALE = 693;          /* por si faltan los tokens */
  var LIMPIA = 480 / 700;               /* sin frente de puntos, el círculo limpio tarda menos */

  /* Curvas: la entrada arranca deprisa y frena al llenar; la salida es simétrica */
  function curva(x1, y1, x2, y2) {
    function b(a, c, t) { return 3 * a * (1 - t) * (1 - t) * t + 3 * c * (1 - t) * t * t + t * t * t; }
    return function (p) {
      if (p <= 0) return 0;
      if (p >= 1) return 1;
      var lo = 0, hi = 1, t = p;
      for (var i = 0; i < 30; i++) {
        var x = b(x1, x2, t);
        if (Math.abs(x - p) < 1e-5) break;
        if (x < p) lo = t; else hi = t;
        t = (lo + hi) / 2;
      }
      return b(y1, y2, t);
    };
  }
  var alEntrar = curva(0.2, 0.55, 0.3, 1), alSalir = curva(0.4, 0, 0.6, 1);

  /* Una copia que no se puede pulsar ni leer dos veces, con sus lienzos dibujados */
  function copia(el) {
    var c = el.cloneNode(true);
    c.removeAttribute("id");
    c.querySelectorAll("[id]").forEach(function (x) { x.removeAttribute("id"); });
    c.querySelectorAll("[name]").forEach(function (x) { x.removeAttribute("name"); });
    c.setAttribute("aria-hidden", "true");
    c.inert = true;
    var a = el.querySelectorAll("canvas"), b = c.querySelectorAll("canvas");
    for (var i = 0; i < a.length; i++) { try { b[i].getContext("2d").drawImage(a[i], 0, 0); } catch (e) { /* un lienzo WebGL sin dibujo guardado */ } }
    return c;
  }
  /* El fondo que se ve detrás de `el`: el suyo o el del primer padre que tenga uno */
  function fondo(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      var f = getComputedStyle(n).backgroundColor;
      if (f && f !== "transparent" && !/,\s*0\)$/.test(f)) return f;
    }
    return "";
  }
  function tiempo(el, nombre, deSerie) {
    var v = getComputedStyle(el).getPropertyValue(nombre).trim(), n = parseFloat(v);
    if (!v || isNaN(n)) return deSerie;
    return /ms$/.test(v) ? n : n * 1000;
  }
  function punto(origen, r) {
    if (origen && typeof origen.x === "number" && typeof origen.y === "number") return { x: origen.x - r.left, y: origen.y - r.top };
    if (origen && (origen.clientX || origen.clientY)) return { x: origen.clientX - r.left, y: origen.clientY - r.top };
    var t = origen && origen.target && origen.target.getBoundingClientRect ? origen.target.getBoundingClientRect() : null;
    if (t && t.width) return { x: t.left + t.width / 2 - r.left, y: t.top + t.height / 2 - r.top };
    return { x: r.width / 2, y: r.height / 2 };
  }

  /* Devuelve el marco a como estaba cuando ya no le queda ninguna copia */
  function suelta(marco) {
    if (!marco.brumaMarco || marco.querySelector(":scope > .bruma-viejo")) return;
    marco.style.position = "";
    marco.brumaMarco = false;
  }

  function mueve(el, cambio, o, entra) {
    o = o || {};
    if (!el || typeof cambio !== "function") return null;
    if (!conMascara || quieto.matches) { cambio(); return null; }
    var marco = o.marco || el.parentNode, r = el.getBoundingClientRect();
    if (!marco || !r.width || !r.height) { cambio(); return null; }
    var redondez = getComputedStyle(el).borderRadius, detras = fondo(el), viejo = copia(el), p = punto(o.origen, r);
    cambio();

    marco.querySelectorAll(":scope > .bruma-viejo").forEach(function (x) { if (x.brumaDe === el) x.remove(); });
    /* El marco tiene que situar a la copia: si no lo hace, se le pide mientras dure */
    if (getComputedStyle(marco).position === "static") { marco.style.position = "relative"; marco.brumaMarco = true; }
    var rm = marco.getBoundingClientRect(), v = doc.createElement("div");
    v.className = "bruma-viejo" + (entra ? "" : " sale") + (conPuntos ? " en-puntos" : "") + (o.clase ? " " + o.clase : "");
    v.brumaDe = el;
    /* En línea, para que las clases de contexto no le cambien el sitio ni le pongan marco */
    v.style.cssText = "position:absolute;display:block;padding:0;border:0;margin:0;min-width:0;min-height:0;" +
      "left:" + (r.left - rm.left - marco.clientLeft + marco.scrollLeft) + "px;top:" + (r.top - rm.top - marco.clientTop + marco.scrollTop) + "px;" +
      "width:" + r.width + "px;height:" + r.height + "px;border-radius:" + redondez + ";background:" + (detras || "transparent");
    v.appendChild(viejo);

    var radio = Math.max(Math.hypot(p.x, p.y), Math.hypot(r.width - p.x, p.y), Math.hypot(p.x, r.height - p.y), Math.hypot(r.width - p.x, r.height - p.y));
    var tope = radio + (conPuntos ? FRENTE + 4 : 0) + 2;
    var dura = (entra ? tiempo(el, "--bruma-entra", ENTRA) : tiempo(el, "--bruma-sale", SALE)) * (conPuntos ? 1 : LIMPIA);
    v.style.setProperty("--ox", p.x + "px"); v.style.setProperty("--oy", p.y + "px");
    v.style.setProperty("--gx", (p.x - PASO / 2) + "px"); v.style.setProperty("--gy", (p.y - PASO / 2) + "px");
    v.style.setProperty("--r", (entra ? 0 : tope) + "px");
    marco.appendChild(v);

    var t0 = performance.now();
    (function cuadro(t) {
      if (!v.isConnected) { suelta(marco); return; }
      var k = dura > 0 ? Math.min(1, Math.max(0, (t - t0) / dura)) : 1;
      v.style.setProperty("--r", (entra ? alEntrar(k) * tope : (1 - alSalir(k)) * tope) + "px");
      if (k < 1) requestAnimationFrame(cuadro);
      else { v.remove(); suelta(marco); }
    })(t0);
    return v;
  }

  window.TrigloryBruma = {
    entra: function (el, cambio, opciones) { return mueve(el, cambio, opciones, true); },
    sale: function (el, cambio, opciones) { return mueve(el, cambio, opciones, false); }
  };
})();
