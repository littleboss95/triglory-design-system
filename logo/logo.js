/* Triglory · logo
   Dibuja el logo (la medalla en trama de líneas y TRIGLORY al lado) dentro de cada <a class="marca">. Necesita
   logo/motor.js cargado antes. Hasta que se dibuja, y sin JS, queda el nombre en texto (<b>Triglory</b>).

   Qué se dibuja lo dice <html>, o la propia marca si quiere otra cosa:
   - data-logo: "aro" | "canto" | "luna" (el dibujo; de serie, "aro").
   - data-logo-letra: una de las de LETRAS (de serie, "besley").
   - data-logo-tinta="viva": la medalla en el color tal cual en vez de con menos luz (css/componentes/marca.css).
   La altura sale del CSS (.marca-tg) y los colores, de los tokens: sigue a la versión de color.
   El dibujo, la letra y el tono están a prueba: ver docs/principios.md. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, M = window.TrigloryMotor;
  if (!M) return;
  var NOMBRE = "TRIGLORY";

  var SERIF = "Rockwell, Georgia, serif", PALO = "'Libre Franklin', 'Helvetica Neue', sans-serif";
  /* Las doce letras candidatas. css: la familia tal como la pide Google Fonts (las dos sin css ya las carga la página) */
  var LETRAS = [
    { id: "besley", familia: "Besley", peso: 900, esp: 0.02, resto: SERIF },
    { id: "alfa", familia: "Alfa Slab One", peso: 400, esp: 0.02, resto: SERIF, css: "Alfa+Slab+One" },
    { id: "zilla", familia: "Zilla Slab", peso: 700, esp: 0.04, resto: SERIF, css: "Zilla+Slab:wght@700" },
    { id: "graduate", familia: "Graduate", peso: 400, esp: 0.05, resto: SERIF, css: "Graduate" },
    { id: "franklin", familia: "Libre Franklin", peso: 800, esp: 0.01, resto: PALO },
    { id: "chivo", familia: "Chivo", peso: 900, esp: 0, resto: PALO, css: "Chivo:wght@900" },
    { id: "gabarito", familia: "Gabarito", peso: 800, esp: 0.02, resto: PALO, css: "Gabarito:wght@800" },
    { id: "shoulders", familia: "Big Shoulders Display", peso: 800, esp: 0.03, resto: PALO, css: "Big+Shoulders+Display:wght@800" },
    { id: "sofia", familia: "Sofia Sans Extra Condensed", peso: 800, esp: 0.03, resto: PALO, css: "Sofia+Sans+Extra+Condensed:wght@800" },
    { id: "barlow", familia: "Barlow Condensed", peso: 800, estilo: "italic", esp: 0.02, resto: PALO, css: "Barlow+Condensed:ital,wght@1,800" },
    { id: "cinzel", familia: "Cinzel", peso: 800, esp: 0.07, resto: SERIF, css: "Cinzel:wght@800" },
    { id: "bodoni", familia: "Bodoni Moda", peso: 800, esp: 0.03, resto: SERIF, css: "Bodoni+Moda:wght@800" }
  ];
  var letra = function (id) { return LETRAS.filter(function (f) { return f.id === id; })[0]; };

  /* ---------- Medalla + nombre en un solo SVG ----------
     Las mayúsculas miden 46 de alto (el disco, 100) y van centradas con él, a 23 de distancia */
  var CAJA = 46, HUECO = 23, cuenta = 0;
  var medidor = doc.createElement("canvas").getContext("2d");
  function svg(id, f, alto) {
    /* Unos 3 px de pantalla por fila, entre 9 y 15 filas */
    var filas = Math.max(9, Math.min(15, Math.round(alto / 3))), t = M.trazos(id, filas), red = M.red;
    var familia = "'" + f.familia + "', " + f.resto;
    medidor.font = (f.estilo || "normal") + " " + f.peso + " 200px " + familia;
    var h = medidor.measureText("H"), m = medidor.measureText(NOMBRE);
    var cuerpo = CAJA / ((h.actualBoundingBoxAscent || 140) / 200), esp = f.esp * cuerpo;
    var sobra = Math.max(0, (m.actualBoundingBoxRight || m.width) - m.width) / 200;
    var ancho = 100 + HUECO + (m.width / 200 + sobra) * cuerpo + esp * (NOMBRE.length - 1), fid = "tg-dif" + (++cuenta);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 ' + red(ancho) + ' 100" width="' + red(alto * ancho / 100) + '" height="' + alto + '" overflow="visible" aria-hidden="true" focusable="false">' +
      M.filtro(fid, filas) +
      '<g filter="url(#' + fid + ')"><path class="tg-c" d="' + t.color + '"/><path class="tg-t" d="' + t.tinta + '"/></g>' +
      '<text class="tg-t" x="' + (50 + HUECO) + '" y="' + CAJA / 2 + '" font-family="' + familia + '" font-weight="' + f.peso + '" font-style="' + (f.estilo || "normal") + '" font-size="' + red(cuerpo) + '" letter-spacing="' + red(esp) + '">' + NOMBRE + "</text></svg>";
  }

  /* La letra se pide a Google Fonts la primera vez que hace falta; si no llega, se pinta con la de respaldo */
  var esperas = {};
  function carga(f) {
    if (esperas[f.id]) return esperas[f.id];
    var hoja = Promise.resolve();
    if (f.css) {
      hoja = new Promise(function (ok) {
        var l = doc.createElement("link");
        l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=" + f.css + "&display=swap";
        l.onload = l.onerror = ok;
        doc.head.appendChild(l);
      });
    }
    var llega = hoja.then(function () {
      if (!doc.fonts || !doc.fonts.load) return null;
      return doc.fonts.load((f.estilo || "normal") + " " + f.peso + " 40px '" + f.familia + "'", NOMBRE).catch(function () {});
    });
    return (esperas[f.id] = Promise.race([llega, new Promise(function (ok) { setTimeout(ok, 4000); })]));
  }

  function eleccion(a) {
    var id = a.getAttribute("data-logo") || root.getAttribute("data-logo");
    var f = letra(a.getAttribute("data-logo-letra") || root.getAttribute("data-logo-letra")) || LETRAS[0];
    return { id: M.LOGOS[id] ? id : "aro", letra: f };
  }
  /* Dibuja una marca si ha cambiado algo: el dibujo, la letra o la altura que le da el CSS */
  function pinta(a) {
    var e = eleccion(a), caja = a.querySelector(".marca-tg");
    if (!caja) {
      caja = doc.createElement("span");
      caja.className = "marca-tg";
      a.appendChild(caja);
    }
    a.classList.add("con-logo");
    var alto = Math.round(parseFloat(getComputedStyle(caja).height)) || 42, clave = e.id + "|" + e.letra.id + "|" + alto;
    if (caja.getAttribute("data-clave") === clave) return;
    caja.innerHTML = svg(e.id, e.letra, alto);
    caja.setAttribute("data-clave", clave);
  }
  var turno = 0;
  function pintaTodo(fuerza) {
    var marcas = Array.prototype.slice.call(doc.querySelectorAll(".marca")), mio = ++turno;
    var letras = {};
    marcas.forEach(function (a) { var f = eleccion(a).letra; letras[f.id] = f; });
    Promise.all(Object.keys(letras).map(function (k) { return carga(letras[k]); })).then(function () {
      if (mio !== turno) return;
      marcas.forEach(function (a) {
        var c = a.querySelector(".marca-tg");
        if (fuerza && c) c.removeAttribute("data-clave");
        pinta(a);
      });
    });
  }

  window.TrigloryLogo = { NOMBRE: NOMBRE, LETRAS: LETRAS, svg: svg, carga: carga, pinta: pinta, pintaTodo: pintaTodo };

  function arranca() {
    pintaTodo(true);
    /* El logo cambia de tamaño con el ancho de la pantalla: se vuelve a dibujar si le toca */
    var pendiente = 0;
    window.addEventListener("resize", function () {
      if (!pendiente) pendiente = requestAnimationFrame(function () { pendiente = 0; pintaTodo(false); });
    });
    new MutationObserver(function () { pintaTodo(false); }).observe(root, { attributes: true, attributeFilter: ["data-logo", "data-logo-letra"] });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", arranca); else arranca();
})();
