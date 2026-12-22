/* Triglory · página de referencia
   Lo que mueve esta página: los selectores de versión, las tablas de tokens (leídas del CSS en vivo), el contraste,
   las muestras del logo, los dibujos y los filamentos, y lo justo para que los componentes respondan.
   No forma parte del sistema. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var $ = function (s, d) { return (d || doc).querySelector(s); };
  var $$ = function (s, d) { return Array.prototype.slice.call((d || doc).querySelectorAll(s)); };
  var SVG = "http://www.w3.org/2000/svg";
  var crea = function (tag, clase, texto) { var e = doc.createElement(tag); if (clase) e.className = clase; if (texto !== undefined) e.textContent = texto; return e; };
  var token = function (nombre, el) { return getComputedStyle(el || root).getPropertyValue(nombre).trim(); };

  /* ---------- Versión: fondo, color del evento, logo ---------- */
  var TEMAS = [["claro", "Blanco", "#ffffff"], ["oscuro", "Caucho", "#0d0f0e"]];
  var ACENTOS = [["pervinca", "Pervinca", "#8fa8ff"], ["lima", "Lima", "#d1ff00"], ["azul", "Azul", "#0637d6"], ["violeta", "Violeta", "#612aeb"], ["pera", "Pera", "#cdd620"]];
  var M = window.TrigloryMotor, L = window.TrigloryLogo;
  /* El logo decidido va primero; detrás, los demás para comparar */
  var LOGOS = Object.keys(M.LOGOS).sort(function (a, b) { return (b === L.LOGO) - (a === L.LOGO); })
    .map(function (k) { return [k, M.LOGOS[k].nombre]; });
  var TINTAS = [["", "Con menos luz"], ["viva", "Tal cual"]];

  function grupo(caja, lista, atributo, alCambiar) {
    lista.forEach(function (o) {
      var b = crea("button", "destino");
      b.type = "button";
      b.setAttribute("data-valor", o[0]);
      if (o[2]) { var i = crea("i"); i.style.setProperty("--c", o[2]); b.appendChild(i); b.title = o[2]; }
      b.appendChild(doc.createTextNode(o[1]));
      caja.appendChild(b);
    });
    var marca = function () {
      var v = root.getAttribute(atributo) || "";
      $$("button", caja).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-valor") === v)); });
    };
    caja.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var v = b.getAttribute("data-valor");
      if (v) root.setAttribute(atributo, v); else root.removeAttribute(atributo);
      marca();
      alCambiar();
    });
    marca();
  }
  grupo($("#ds-temas"), TEMAS, "data-theme", refresca);
  grupo($("#ds-acentos"), ACENTOS, "data-accent", refresca);
  grupo($("#ds-logos"), LOGOS, "data-logo", function () {});
  grupo($("#ds-tintas"), TINTAS, "data-logo-tinta", function () {});
  var selLetra = $("#ds-letra");
  L.LETRAS.forEach(function (f) { var o = crea("option", "", f.nombre || f.familia); o.value = f.id; selLetra.appendChild(o); });
  selLetra.value = root.getAttribute("data-logo-letra") || L.LETRAS[0].id;
  selLetra.addEventListener("change", function () { root.setAttribute("data-logo-letra", selLetra.value); });

  /* ---------- Color: los tokens, con el valor que tienen ahora ---------- */
  var GRUPOS = [
    ["Base: blanco y negro", [["--bg", "Fondo de la página"], ["--surface", "Formularios y paneles"], ["--sunk", "Hundido: al pasar el ratón"],
      ["--card", "Relleno de las tarjetas"], ["--ink", "Texto y filetes fuertes"], ["--muted", "Texto de apoyo"], ["--line", "Filetes finos"]]],
    ["Secundario: el color del evento", [["--accent", "Donde el visitante actúa"], ["--on-accent", "Texto sobre el color"], ["--accent-ink", "El color cuando hace de texto"],
      ["--glow", "Detalles que brillan a oscuras"], ["--accent-muted", "Texto de apoyo sobre el color"], ["--accent-line", "Filetes sobre el color"]]],
    ["Terciario: lima", [["--tertiary", "Detalles concretos, igual en todas las versiones"], ["--on-tertiary", "Texto o raya sobre la lima"],
      ["--tertiary-ink", "La lima cuando hace de texto"], ["--cinta", "La cinta de la medalla"], ["--sobre-cinta", "La raya de la cinta"]]],
    ["Placa", [["--plate-bg", "Fondo: oscuro en todas las versiones"], ["--plate-ink", "Texto"], ["--plate-muted", "Texto de apoyo"], ["--plate-line", "Filetes y puntos"]]],
    ["Banda de contraste", [["--band-bg", "Fondo"], ["--band-surface", "Paneles"], ["--band-sunk", "Hundido"], ["--band-ink", "Texto"],
      ["--band-muted", "Texto de apoyo"], ["--band-line", "Filetes"], ["--band-accent-ink", "El color como texto dentro de la banda"]]]
  ];
  var cajaColores = $("#ds-colores");
  GRUPOS.forEach(function (g) {
    var bloque = crea("div", "ds-grupo"), rejilla = crea("div", "ds-muestras");
    bloque.appendChild(crea("h3", "", g[0]));
    g[1].forEach(function (t) {
      var m = crea("div", "ds-muestra"), i = crea("i"), txt = crea("span");
      i.style.setProperty("--c", "var(" + t[0] + ")");
      txt.appendChild(crea("b", "", t[0]));
      var valor = crea("small", "", "");
      valor.setAttribute("data-token", t[0]);
      txt.appendChild(valor);
      txt.appendChild(crea("small", "", t[1]));
      m.appendChild(i);
      m.appendChild(txt);
      rejilla.appendChild(m);
    });
    bloque.appendChild(rejilla);
    cajaColores.appendChild(bloque);
  });

  /* ---------- Contraste (WCAG 2): cada pareja de texto y fondo que usa el sistema ---------- */
  var PAREJAS = [
    ["--ink", "--bg", "Texto sobre la página"], ["--muted", "--bg", "Texto de apoyo"], ["--muted", "--card", "Texto de apoyo en una tarjeta"],
    ["--accent-ink", "--bg", "El color como texto"], ["--on-accent", "--accent", "Texto sobre el color"],
    ["--accent-muted", "--accent", "Texto de apoyo sobre el color"],
    ["--tertiary-ink", "--bg", "La lima como texto"], ["--on-tertiary", "--tertiary", "Texto sobre la lima"],
    ["--plate-ink", "--plate-bg", "Texto en la placa"], ["--plate-muted", "--plate-bg", "Texto de apoyo en la placa"],
    ["--band-ink", "--band-bg", "Texto en la banda"], ["--band-muted", "--band-bg", "Texto de apoyo en la banda"],
    ["--band-accent-ink", "--band-bg", "El color como texto en la banda"]
  ];
  function luz(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contraste(a, b) { var x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function contrastes() {
    return PAREJAS.map(function (p) { return { texto: p[0], fondo: p[1], uso: p[2], valor: contraste(token(p[0]), token(p[1])) }; });
  }
  window.dsContrastes = contrastes;   // para comprobarlo desde fuera en las diez versiones
  var es = function (n, d) { return n.toFixed(d).replace(".", ","); };

  /* ---------- Medidas ---------- */
  var MEDIDAS = [
    ["--r-s", "Radio de lo que se pulsa o se rellena"], ["--r-m", "Radio de los recuadros"],
    ["--bruma-entra", "Bruma: lo que tarda el color en ocupar una superficie"], ["--bruma-sale", "Bruma: lo que tarda en recogerse"],
    ["--wrap", "Ancho máximo del contenido"], ["--gutter", "Margen lateral"], ["--section", "Aire arriba y abajo de cada sección"],
    ["--measure", "Ancho máximo de un párrafo"], ["--f-display", "Titulares y números"], ["--f-body", "Texto"], ["--f-marca", "El nombre y las palabras clave"]
  ];
  var cuerpoMedidas = $("#ds-medidas");
  MEDIDAS.forEach(function (m) {
    var tr = crea("tr");
    tr.appendChild(crea("th", "", m[0])).setAttribute("scope", "row");
    tr.appendChild(crea("td", "", token(m[0])));
    tr.appendChild(crea("td", "", m[1]));
    cuerpoMedidas.appendChild(tr);
  });
  /* El cuerpo real de cada escalón de la escala de letra, en píxeles */
  function midaEscala() {
    $$("#ds-escala > div").forEach(function (fila) {
      var lbl = $(".lbl", fila), px = parseFloat(getComputedStyle($("p", fila)).fontSize);
      var s = $("small", lbl) || lbl.appendChild(crea("small"));
      s.textContent = es(px, px % 1 ? 1 : 0) + " px";
    });
  }

  function refresca() {
    $$("[data-token]").forEach(function (e) { e.textContent = token(e.getAttribute("data-token")); });
    var cuerpo = $("#ds-contraste");
    cuerpo.textContent = "";
    contrastes().forEach(function (c) {
      var tr = crea("tr");
      tr.appendChild(crea("th", "", c.texto)).setAttribute("scope", "row");
      tr.appendChild(crea("td", "", c.fondo));
      tr.appendChild(crea("td", "", c.uso));
      tr.appendChild(crea("td", "num", es(c.valor, 1) + ":1"));
      tr.appendChild(crea("td", "", c.valor >= 4.5 ? "Pasa" : c.valor >= 3 ? "Solo texto grande" : "No llega"));
      cuerpo.appendChild(tr);
    });
  }
  refresca();
  midaEscala();
  window.addEventListener("resize", midaEscala);

  /* ---------- Logo: las medallas (las tres de la primera ronda y las elegidas de la segunda) ---------- */
  var cajaMedallas = $("#ds-medallas");
  var NOTAS = { aro: "Un aro del color del evento y un núcleo de tinta", canto: "Un disco del color del evento y un canto de tinta", luna: "Dos lunas: la del color y la de tinta. Es la del favicon" };
  NOTAS[L.LOGO] = "El logo. " + (M.LOGOS[L.LOGO] ? M.LOGOS[L.LOGO].nota || "" : "");
  LOGOS.forEach(function (l) {
    var f = crea("figure"), pie = crea("figcaption", "", l[1]);
    f.innerHTML = M.medalla(l[0], { filas: 15 });
    pie.appendChild(crea("small", "", NOTAS[l[0]] || (M.LOGOS[l[0]].nota || "").replace(/\.$/, "")));
    f.appendChild(pie);
    cajaMedallas.appendChild(f);
  });

  /* ---------- Dibujos ---------- */
  function usa(id, clase) {
    var svg = doc.createElementNS(SVG, "svg"), use = doc.createElementNS(SVG, "use");
    if (clase) svg.setAttribute("class", clase);
    svg.setAttribute("viewBox", "0 0 120 120");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#" + id);
    svg.appendChild(use);
    return svg;
  }
  (window.TrigloryIconos || []).forEach(function (id) {
    var f = crea("figure"), tipo = id.charAt(0) === "t";
    f.appendChild(usa(id, tipo ? "" : "dib"));
    f.appendChild(crea("figcaption", "", id));
    $(tipo ? "#ds-iconos-t" : "#ds-iconos-d").appendChild(f);
  });

  /* ---------- Filamentos y metales ---------- */
  var MAT = window.TrigloryMateriales;
  function muestra(hex, nombre, nota, metal) {
    var m = crea("div", "ds-muestra"), i = crea("i", metal ? "metal" : ""), txt = crea("span");
    i.style.setProperty("--c", hex);
    txt.appendChild(crea("b", "", nombre));
    txt.appendChild(crea("small", "", hex));
    if (nota) txt.appendChild(crea("small", "", nota));
    m.appendChild(i);
    m.appendChild(txt);
    return m;
  }
  MAT.FILAMENTOS.forEach(function (c) {
    $("#ds-filamentos").appendChild(muestra(c.hex, c.nombre, c.metal ? "Metálico (PLA seda)" : c.glow ? "A oscuras emite " + MAT.COLOR_BRILLO : "", c.metal));
  });
  MAT.PUESTOS.forEach(function (p) {
    var n = p.metal.charAt(0).toUpperCase() + p.metal.slice(1);
    $("#ds-puestos").appendChild(muestra(p.relieve.hex, n + ", relieve", "Lo que sobresale", true));
    $("#ds-puestos").appendChild(muestra(p.fondo.hex, n + ", fondo", "El cuerpo de la pieza", true));
  });

  /* ---------- Componentes que responden ---------- */
  /* Placa: el nombre del evento, en la medalla */
  var nombre = $("#ev-nombre"), enMedalla = $("#m-nombre");
  nombre.addEventListener("input", function () { enMedalla.textContent = nombre.value.trim() || "Tu evento aquí"; });

  /* Tarjetas: elegir una pieza o una opción */
  doc.addEventListener("click", function (e) {
    var pick = e.target.closest(".pick");
    if (pick) {
      var puesta = pick.getAttribute("aria-pressed") !== "true";
      var pieza = pick.closest(".pieza"), ancha = pieza.classList.contains("pieza-ancha");
      var cambio = function () { pick.setAttribute("aria-pressed", String(puesta)); pieza.classList.toggle("is-on", puesta); };
      /* Entrada en Bruma. En la tarjeta ancha el color solo ocupa la base, que se pinta según las clases de
         su tarjeta: la copia cuelga de la lista y lleva las clases que tenía la tarjeta */
      var B = window.TrigloryBruma;
      if (!B) cambio();
      else if (ancha) B[puesta ? "entra" : "sale"]($(".pieza-base", pieza), cambio, { origen: e, marco: pieza.parentNode, clase: "pieza pieza-ancha" + (puesta ? "" : " is-on") });
      else B[puesta ? "entra" : "sale"](pieza, cambio, { origen: e });
      return;
    }
    var sup = e.target.closest("#ds-bruma-muestra");
    if (sup) {
      var conColor = sup.getAttribute("aria-pressed") !== "true";
      var pinta = function () { sup.setAttribute("aria-pressed", String(conColor)); sup.classList.toggle("is-on", conColor); };
      if (window.TrigloryBruma) window.TrigloryBruma[conColor ? "entra" : "sale"](sup, pinta, { origen: e }); else pinta();
      return;
    }
    var presion = e.target.closest(".taller-puestos .puesto, .taller-modo button, #taller-destinos .destino, #taller-subs .destino, .paleta .tinte");
    if (presion) {
      $$("[aria-pressed]", presion.parentNode).forEach(function (b) { b.setAttribute("aria-pressed", String(b === presion)); });
    }
  });
  doc.addEventListener("change", function (e) {
    var op = e.target.closest(".opcion");
    if (op) op.classList.toggle("is-on", e.target.checked);
  });
  $("#ds-form").addEventListener("submit", function (e) { e.preventDefault(); });

  /* Bandeja */
  var bandeja = $("#bandeja"), botonBandeja = $("#ds-bandeja-boton");
  function ponBandeja(si) {
    bandeja.hidden = !si;
    doc.body.classList.toggle("con-bandeja", si);
    botonBandeja.setAttribute("aria-pressed", String(si));
    botonBandeja.textContent = si ? "Esconder la bandeja" : "Enseñar la bandeja";
  }
  botonBandeja.addEventListener("click", function () { ponBandeja(bandeja.hidden); });
  $("#ds-bandeja-vaciar").addEventListener("click", function () { ponBandeja(false); });

  /* Ventanas */
  doc.addEventListener("click", function (e) {
    var abre = e.target.closest("[data-abre]"), cierra = e.target.closest("[data-cierra]");
    if (abre) { var d = doc.getElementById(abre.getAttribute("data-abre")); if (d && !d.open) d.showModal(); }
    if (cierra) cierra.closest("dialog").close();
  });
  $$("dialog").forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });   // pulsar fuera la cierra
  });

  /* Modelo de muestra: el dibujo apilado en doce capas */
  function capas(caja, dib) {
    for (var i = 0; i < 12; i++) {
      var s = usa(dib, "dib");
      s.style.setProperty("--i", i);
      caja.appendChild(s);
    }
  }
  capas($("#taller-modelo"), "d-medalla");
  var propLista = $("#prop-lista");
  [["var-a", "A", "Color del evento"], ["var-b", "B", "Un solo color"], ["var-c", "C", "Dos colores"]].forEach(function (v) {
    var li = crea("li"), visor = crea("div", "visor"), m = crea("div", "modelo " + v[0]), p = crea("p");
    capas(m, "d-llavero");
    visor.appendChild(m);
    p.appendChild(crea("b", "", v[1]));
    p.appendChild(doc.createTextNode(v[2]));
    li.appendChild(visor);
    li.appendChild(p);
    propLista.appendChild(li);
  });
  $("#prop-giro").addEventListener("input", function (e) { propLista.style.setProperty("--ry", e.target.value + "deg"); });

  /* Personalizador: pasos, pegatinas, piezas, destinos y paleta */
  var taller = $("#taller"), PASOS = [["tipo", "Tipo"], ["opciones", "Opciones"], ["puesto", "Puesto"], ["colores", "Colores"]], paso = 0;
  var cajaPasos = $("#taller-pasos");
  PASOS.forEach(function (p, n) {
    var b = crea("button");
    b.type = "button";
    b.id = "tab-" + p[0];
    b.setAttribute("role", "tab");
    b.setAttribute("aria-controls", "paso-" + p[0]);
    b.appendChild(crea("span", "num", String(n + 1)));
    b.appendChild(doc.createTextNode(p[1]));
    b.addEventListener("click", function () { vePaso(n); });
    cajaPasos.appendChild(b);
  });
  function vePaso(n) {
    paso = Math.max(0, Math.min(PASOS.length - 1, n));
    taller.setAttribute("data-paso", PASOS[paso][0]);
    PASOS.forEach(function (p, i) {
      $("#tab-" + p[0]).setAttribute("aria-selected", String(i === paso));
      $("#paso-" + p[0]).hidden = i !== paso;
    });
    $("#taller-atras").hidden = paso === 0;
    $("#taller-sig").textContent = paso === PASOS.length - 1 ? "Añadir a mi evento" : "Siguiente";
  }
  $("#taller-atras").addEventListener("click", function () { vePaso(paso - 1); });
  $("#taller-sig").addEventListener("click", function () { if (paso === PASOS.length - 1) taller.close(); else vePaso(paso + 1); });
  vePaso(0);

  var TIPOS = [
    ["Silueta con relieve", "t-silueta", ["86 × 88 mm", "Relieve en 5 alturas", "Con tu nombre"]],
    ["Recorrido en relieve", "t-recorrido", ["76 mm de diámetro", "Mapa y ruta", "4 colores"]],
    ["Spinner", "t-spinner", ["76 mm de diámetro", "Disco que gira", "2 piezas"]],
    ["Nocturna", "t-nocturna", ["56 × 86 mm", "Brilla a oscuras", "3 colores"]]
  ];
  var cajaTipos = $("#taller-tipos");
  TIPOS.forEach(function (t, n) {
    var b = crea("button", "pegatina"), datos = crea("small");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(n === 0));
    b.appendChild(usa(t[1]));
    b.appendChild(crea("b", "", t[0]));
    t[2].forEach(function (linea) { datos.appendChild(crea("span", "", linea)); });
    b.appendChild(datos);
    cajaTipos.appendChild(b);
  });
  cajaTipos.addEventListener("click", function (e) {
    var b = e.target.closest(".pegatina");
    if (b) $$(".pegatina", cajaTipos).forEach(function (o) { o.setAttribute("aria-checked", String(o === b)); });
  });

  function destino(caja, texto, c, c2, puesto) {
    var b = crea("button", "destino"), i = crea("i");
    b.type = "button";
    b.setAttribute("aria-pressed", String(!!puesto));
    i.style.setProperty("--c", c);
    if (c2) i.style.setProperty("--c2", c2);
    b.appendChild(i);
    b.appendChild(doc.createTextNode(texto));
    caja.appendChild(b);
  }
  var oro = MAT.PUESTOS[0].relieve.hex, plata = MAT.PUESTOS[1].relieve.hex;
  destino($("#taller-subs"), "Todas", oro, plata, true);
  destino($("#taller-subs"), "Liga · 1.º", oro);
  destino($("#taller-subs"), "Torneo 1 · 1.º", oro);
  destino($("#taller-subs"), "Torneo 2 · 2.º", plata);
  destino($("#taller-destinos"), "Base", MAT.MATERIAL.tinta.color, "", true);
  destino($("#taller-destinos"), "Color del evento", MAT.MATERIAL.acento.color);
  destino($("#taller-destinos"), "Relieve", MAT.MATERIAL.claro.color, MAT.MATERIAL.gris.color);
  MAT.FILAMENTOS.forEach(function (c) {
    var b = crea("button", "tinte" + (c.metal ? " metal" : "") + (c.glow ? " brilla" : ""));
    b.type = "button";
    b.title = c.nombre;
    b.setAttribute("aria-label", c.nombre);
    b.setAttribute("aria-pressed", String(c.id === "negro"));
    b.style.setProperty("--c", c.hex);
    $("#taller-paleta").appendChild(b);
  });
})();
