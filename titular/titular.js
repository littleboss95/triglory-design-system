/* Triglory · titular
   Palabra que cambia dentro de un titular. La marca lleva la primera palabra escrita y las demás en
   data-palabras, separadas por una barra. Pasa por todas una vez y se queda en la última:

     <h1>Que tu evento <span class="h1-fin">sea <mark data-palabras="único|irrepetible|compartido|memorable">recordado</mark>.</span></h1>

   data-pausa (milisegundos) cambia lo que dura cada palabra. Sin este guion se lee la primera.
   El trozo .h1-fin no se parte: el guion mide lo que ocupa con la palabra más larga y lo deja en --fin.
   Los estilos están en css/componentes/hero.css. */
(function () {
  "use strict";

  var PAUSA = 1500;   /* lo que se ve cada palabra */
  var CAMBIO = 520;   /* lo que tarda el cambio: un poco más que la transición del CSS */

  function monta(caja) {
    if (caja.dataset.titular) return;
    var palabras = (caja.dataset.palabras || "").split("|").map(function (p) { return p.trim(); }).filter(Boolean);
    if (!palabras.length) return;
    caja.dataset.titular = "1";

    var pausa = parseInt(caja.dataset.pausa, 10) || PAUSA;
    var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var actual = document.createElement("span");
    actual.textContent = caja.textContent.trim();
    caja.textContent = "";
    caja.appendChild(actual);

    /* El final del titular no se parte, así que tiene que caber con la palabra más larga: se mide con cada una
       y se deja en --fin, en veces el cuerpo de la letra, para que el CSS ajuste el cuerpo a la columna */
    function mide() {
      var fin = caja.closest(".h1-fin"), titular = fin && fin.parentElement;
      if (!fin || caja.children.length !== 1) return;
      var cuerpo = parseFloat(getComputedStyle(titular).fontSize), puesta = actual.textContent, mayor = 0;
      [puesta].concat(palabras).forEach(function (p) {
        actual.textContent = p;
        mayor = Math.max(mayor, fin.getBoundingClientRect().width / cuerpo);
      });
      actual.textContent = puesta;
      if (mayor) titular.style.setProperty("--fin", (mayor + 0.1).toFixed(2));
    }

    function paso() {
      var palabra = palabras.shift();
      if (!palabra) return;
      if (quieto) {
        actual.textContent = palabra;
      } else {
        var antes = getComputedStyle(caja).width;
        var sale = actual;
        actual = document.createElement("span");
        actual.className = "entra";
        actual.textContent = palabra;
        sale.className = "sale";
        sale.setAttribute("aria-hidden", "true");
        caja.appendChild(actual);
        var despues = getComputedStyle(caja).width;
        caja.style.width = antes;
        void caja.offsetWidth;
        caja.style.width = despues;
        actual.className = "";
        setTimeout(function () { sale.remove(); caja.style.width = ""; }, CAMBIO);
      }
      if (palabras.length) setTimeout(paso, pausa + (quieto ? 0 : CAMBIO));
    }

    var empieza = function () { mide(); setTimeout(paso, pausa); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(empieza, empieza); else empieza();
  }

  function arranca() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-palabras]"), monta);
  }

  window.TrigloryTitular = { monta: monta, arranca: arranca };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arranca); else arranca();
})();
