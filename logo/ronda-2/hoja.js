/* Triglory · segunda ronda de logos: monta la hoja de pruebas con todas las variantes apuntadas.
   Cada una se ve grande, con el nombre al lado, a 32 y 16 px (sin desenfoque, como iría el favicon) y sobre
   la placa oscura. window.r2Informe() devuelve los fallos y las medidas de cada variante. */
(function () {
  "use strict";
  var doc = document, R = window.TrigloryRonda, caja = doc.getElementById("r2"), nav = doc.getElementById("r2-nav");
  var solo = new URLSearchParams(location.search).get("solo");
  var NOMBRES = { base: "Base", soles: "Soles", desplazadas: "Líneas desplazadas", eclipses: "Eclipses", tres: "Tres" };
  var crea = function (tag, clase, texto) { var e = doc.createElement(tag); if (clase) e.className = clase; if (texto !== undefined) e.textContent = texto; return e; };
  var informe = [];

  var territorios = [];
  R.variantes.forEach(function (v) { if (territorios.indexOf(v.territorio) < 0) territorios.push(v.territorio); });
  territorios.forEach(function (t) {
    if (solo && t !== solo && t !== "base") return;
    var lista = R.variantes.filter(function (v) { return v.territorio === t; });
    var grupo = crea("section", "r2-grupo"), h = crea("h2", "", NOMBRES[t] || t), rejilla = crea("div", "r2-lista");
    grupo.id = t;
    h.appendChild(crea("small", "", lista.length + (lista.length === 1 ? " variante" : " variantes")));
    grupo.appendChild(h);
    var a = crea("a", "", NOMBRES[t] || t);
    a.href = "#" + t;
    nav.appendChild(a);
    lista.forEach(function (v) {
      var tarjeta = crea("article", "r2"), dato = { id: v.id, territorio: t, error: "" };
      tarjeta.id = v.id;
      try {
        var tr = R.trazos(v.id);
        dato.color = tr.color.length; dato.tinta = tr.tinta.length;
        if (!tr.color || !tr.tinta) dato.error = "falta una de las dos tintas";
        if (/NaN|undefined|Infinity/.test(tr.color + tr.tinta)) dato.error = "hay números rotos en el trazado";
        var grande = crea("div", "r2-grande");
        grande.innerHTML = R.medalla(v.id);
        var usos = crea("div", "r2-usos"), marca = crea("span", "r2-marca"), chicos = crea("span", "r2-chicos");
        marca.innerHTML = R.medalla(v.id);
        marca.appendChild(crea("b", "", "triglory"));
        chicos.innerHTML = R.medalla(v.id, { alto: 32, difuso: false }) + R.medalla(v.id, { alto: 16, difuso: false });
        usos.appendChild(marca);
        usos.appendChild(chicos);
        var placa = crea("div", "r2-placa"), marca2 = crea("span", "r2-marca");
        marca2.innerHTML = R.medalla(v.id);
        marca2.appendChild(crea("b", "", "triglory"));
        placa.appendChild(marca2);
        placa.insertAdjacentHTML("beforeend", R.medalla(v.id, { alto: 24, difuso: false }));
        tarjeta.appendChild(grande);
        tarjeta.appendChild(usos);
        tarjeta.appendChild(placa);
        dato.grande = grande;
      } catch (e) {
        dato.error = String(e && e.message || e);
      }
      tarjeta.appendChild(crea("h3", "", v.nombre));
      tarjeta.appendChild(crea("p", "", v.idea));
      tarjeta.appendChild(crea("code", "", v.id + (v.difuso ? " · difuminado" : " · nítido")));
      dato.tarjeta = tarjeta;
      informe.push(dato);
      rejilla.appendChild(tarjeta);
    });
    grupo.appendChild(rejilla);
    caja.appendChild(grupo);
  });
  /* Con todo ya en la página: lo que ocupa cada dibujo, que tiene que caber en el disco de 100 (se admite algo de aire) */
  informe.forEach(function (dato) {
    if (dato.grande) {
      var g = dato.grande.querySelector("g").getBBox();
      dato.caja = [g.x, g.y, g.x + g.width, g.y + g.height].map(function (n) { return Math.round(n * 10) / 10; });
      if (!dato.error && (g.x < -56 || g.y < -56 || g.x + g.width > 56 || g.y + g.height > 56)) dato.error = "se sale del disco: " + dato.caja.join(", ");
      if (!dato.error && (g.width < 70 || g.height < 70)) dato.error = "se queda pequeño dentro del disco: " + dato.caja.join(", ");
    }
    if (dato.error) dato.tarjeta.appendChild(crea("p", "r2-error", "Fallo: " + dato.error));
    delete dato.grande; delete dato.tarjeta;
  });
  window.r2Informe = function () { return informe; };
})();
