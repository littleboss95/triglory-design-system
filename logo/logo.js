/* Triglory · logo
   Dibuja el logo (la medalla en trama de líneas y el nombre al lado, en minúsculas y con la letra de marca)
   dentro de cada <a class="marca">. Necesita logo/motor.js y logo/dibujos.js cargados antes: el dibujo del
   logo, Paso, viene en dibujos.js. Hasta que se dibuja, y sin JS, queda el nombre en texto (<b>triglory</b>).

   El logo decidido (13-12-2026): la medalla Paso (rayas desplazadas, el disco en pervinca y el canto en negro)
   y el nombre en minúsculas completas y en Jost. Es lo que sale de serie.
   Lo demás sigue para comparar. <html>, o la propia marca si quiere otra cosa:
   - data-logo: "paso" (de serie; sin logo/dibujos.js cae en "aro"), "aro" | "canto" | "luna" de la primera
     ronda o "desfase" | "mitades" | "ondas" de la segunda.
   - data-logo-letra: una de las de LETRAS (de serie, "jost", la de --f-marca).
   - data-logo-tinta="viva": la medalla en el color tal cual en vez de con menos luz (css/componentes/marca.css).
   - data-logo-caja: cómo se escribe el nombre: "minusculas" (de serie y decidido), "mayusculas" o "inicial"
     (Triglory). Puede ir solo en una marca (la del menú, por ejemplo). Tras cambiarlo en una marca, pintaTodo().
   La altura sale del CSS (.marca-tg) y los colores, de los tokens: sigue a la versión de color. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, M = window.TrigloryMotor;
  if (!M) return;
  var NOMBRE = "triglory", LOGO = "paso";

  var PALO = "'Libre Franklin', 'Helvetica Neue', sans-serif";
  /* Las letras: la primera, Jost, es la de marca y la de serie; las otras, geométricas en cursiva, quedan para
     comparar. css: la familia tal como la pide Google Fonts (la primera ya la carga la página).
     ancho: el del eje de anchura, si la letra lo tiene */
  var LETRAS = [
    { id: "jost", familia: "Jost", peso: 600, css: "Jost:ital,wght@1,600" },
    { id: "sofia-semi", familia: "Sofia Sans Semi Condensed", peso: 700, css: "Sofia+Sans+Semi+Condensed:ital,wght@1,700" },
    { id: "sofia-estrecha", familia: "Sofia Sans Condensed", peso: 700, css: "Sofia+Sans+Condensed:ital,wght@1,700" },
    { id: "georama-semi", familia: "Georama", peso: 600, ancho: "semi-condensed", css: "Georama:ital,wdth,wght@1,62.5..150,600" },
    { id: "georama-estrecha", familia: "Georama", peso: 600, ancho: "condensed", css: "Georama:ital,wdth,wght@1,62.5..150,600" },
    { id: "zalando", familia: "Zalando Sans", peso: 600, ancho: "semi-condensed", css: "Zalando+Sans:ital,wdth,wght@1,75..125,600" },
    { id: "instrument", familia: "Instrument Sans", peso: 600, ancho: "semi-condensed", css: "Instrument+Sans:ital,wdth,wght@1,75..100,600" },
    { id: "hubot", familia: "Hubot Sans", peso: 600, ancho: "semi-condensed", css: "Hubot+Sans:ital,wdth,wght@1,75..125,600" },
    { id: "kanit", familia: "Kanit", peso: 600, css: "Kanit:ital,wght@1,600" },
    { id: "glory", familia: "Glory", peso: 700, css: "Glory:ital,wght@1,700" }
  ];
  var NOMBRES = { "sofia-semi": "Sofia Sans Semi Condensed", "sofia-estrecha": "Sofia Sans Condensed", "georama-semi": "Georama, algo estrecha", "georama-estrecha": "Georama, estrecha",
    zalando: "Zalando Sans", instrument: "Instrument Sans", hubot: "Hubot Sans", kanit: "Kanit", jost: "Jost", glory: "Glory" };
  LETRAS.forEach(function (f) { f.nombre = NOMBRES[f.id]; f.estilo = "italic"; f.esp = f.esp || 0; f.resto = PALO; });
  /* El nombre según la caja elegida */
  var CAJAS = { minusculas: NOMBRE, mayusculas: NOMBRE.toUpperCase(), inicial: NOMBRE.charAt(0).toUpperCase() + NOMBRE.slice(1) };
  var letra = function (id) { return LETRAS.filter(function (f) { return f.id === id; })[0]; };
  /* La letra tal como la pide un lienzo o document.fonts */
  var fuente = function (f, cuerpo) { return f.estilo + " " + f.peso + " " + (f.ancho ? f.ancho + " " : "") + cuerpo + "px '" + f.familia + "'"; };

  /* ---------- Medalla + nombre en un solo SVG ----------
     El nombre va en minúsculas: el ojo de la letra (la altura de la x) mide 40, con el disco en 100, y va
     centrado con él, a 20 de distancia. Los palos de la t y la l suben y los de la g y la y bajan a partes
     parecidas, así que el conjunto queda centrado */
  var OJO = 40, HUECO = 20, cuenta = 0;
  var medidor = doc.createElement("canvas").getContext("2d");
  function svg(id, f, alto, caja) {
    var texto = CAJAS[caja] || NOMBRE;
    /* Unos 3 px de pantalla por fila, entre 9 y 15 filas */
    var filas = Math.max(9, Math.min(15, Math.round(alto / 3))), red = M.red;
    var familia = "'" + f.familia + "', " + f.resto;
    medidor.font = fuente(f, 200) + ", " + f.resto;
    var x = medidor.measureText("x"), m = medidor.measureText(texto);
    var cuerpo = OJO / ((x.actualBoundingBoxAscent || 100) / 200), esp = f.esp * cuerpo;
    /* La cursiva se sale por la derecha de su caja: se cuenta para que no pise lo que venga después */
    var sobra = Math.max(0, (m.actualBoundingBoxRight || m.width) - m.width) / 200;
    var ancho = 100 + HUECO + (m.width / 200 + sobra) * cuerpo + esp * (texto.length - 1), fid = "tg-dif" + (++cuenta);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 ' + red(ancho) + ' 100" width="' + red(alto * ancho / 100) + '" height="' + alto + '" overflow="visible" aria-hidden="true" focusable="false">' +
      M.pieza(id, fid, { filas: filas }) +
      '<text class="tg-t" x="' + (50 + HUECO) + '" y="' + OJO / 2 + '" font-family="' + familia + '" font-weight="' + f.peso + '" font-style="' + f.estilo + '"' +
      (f.ancho ? ' style="font-stretch:' + f.ancho + '"' : "") + ' font-size="' + red(cuerpo) + '" letter-spacing="' + red(esp) + '">' + texto + "</text></svg>";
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
      return doc.fonts.load(fuente(f, 40), CAJAS.inicial + CAJAS.mayusculas).catch(function () {});
    });
    return (esperas[f.id] = Promise.race([llega, new Promise(function (ok) { setTimeout(ok, 4000); })]));
  }

  function eleccion(a) {
    var id = a.getAttribute("data-logo") || root.getAttribute("data-logo");
    var f = letra(a.getAttribute("data-logo-letra") || root.getAttribute("data-logo-letra")) || LETRAS[0];
    var caja = a.getAttribute("data-logo-caja") || root.getAttribute("data-logo-caja");
    return { id: M.LOGOS[id] ? id : M.LOGOS[LOGO] ? LOGO : "aro", letra: f, caja: CAJAS[caja] ? caja : "minusculas" };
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
    var alto = Math.round(parseFloat(getComputedStyle(caja).height)) || 42, clave = e.id + "|" + e.letra.id + "|" + alto + "|" + e.caja;
    if (caja.getAttribute("data-clave") === clave) return;
    caja.innerHTML = svg(e.id, e.letra, alto, e.caja);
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

  window.TrigloryLogo = { NOMBRE: NOMBRE, LOGO: LOGO, CAJAS: CAJAS, LETRAS: LETRAS, svg: svg, carga: carga, pinta: pinta, pintaTodo: pintaTodo };

  function arranca() {
    pintaTodo(true);
    /* El logo cambia de tamaño con el ancho de la pantalla: se vuelve a dibujar si le toca */
    var pendiente = 0;
    window.addEventListener("resize", function () {
      if (!pendiente) pendiente = requestAnimationFrame(function () { pendiente = 0; pintaTodo(false); });
    });
    new MutationObserver(function () { pintaTodo(false); }).observe(root, { attributes: true, attributeFilter: ["data-logo", "data-logo-letra", "data-logo-caja"] });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", arranca); else arranca();
})();
