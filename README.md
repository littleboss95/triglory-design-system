# Triglory Design System

Sistema de diseño de Triglory: los fundamentos visuales y los componentes con los que se construyen la web y el resto de piezas de la marca.

## Verlo

Abre `docs/index.html` en el navegador. La página está hecha con el propio sistema y enseña todo en uso: color, letra, logo, componentes, tramas, dibujos y materiales. Arriba se cambia de fondo y de color del evento.

La versión también se puede pedir en la dirección: `docs/index.html?v=oscuro-pervinca&logo=luna`.

Los criterios y lo que sigue a prueba están en [`docs/principios.md`](docs/principios.md).

## Qué hay

| Carpeta | Contenido |
| --- | --- |
| `tokens/` | `tokens.css`: las tres letras, medidas, radios, los colores de marca (negro, pervinca y lima), dos fondos y cinco colores de evento. `materiales.js`: filamentos y metales de las piezas. |
| `css/` | `triglory.css` lo trae todo. `base.css`, un archivo por componente en `componentes/`, `trama.css` y `bruma.css`. |
| `logo/` | `motor.js` dibuja la medalla en trama de líneas, `logo.js` la pone con el nombre en la página y `favicon.mjs` saca el favicon. `dibujos.js` trae los cuatro elegidos de la segunda ronda, entre ellos Paso, el logo. `ronda-2/` es esa ronda entera: abre `logo/ronda-2/hoja.html`. |
| `titular/` | `titular.js`: la palabra del titular que cambia sola y se queda en la última. |
| `tramas/` | `trama.js` pinta las tramas de líneas y de puntos en lienzos. `datos.js` son los mapas de tono de las figuras. `bruma.js` mueve la entrada en Bruma. |
| `iconos/` | `iconos.svg`: los 28 dibujos a línea. `iconos.js` los mete en la página. |
| `docs/` | La página de referencia y los principios. |

## Usarlo en una página

```html
<html lang="es" data-theme="claro" data-accent="pervinca">
<head>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Besley:wght@500..900&family=Libre+Franklin:wght@400..800&family=Jost:ital,wght@1,600&display=swap">
  <link rel="stylesheet" href="css/triglory.css">
</head>
<body>
  <script src="iconos/iconos.js"></script>
  <a class="marca" href="/" aria-label="Triglory, inicio"><b>triglory</b></a>
  …
  <script src="tramas/datos.js"></script>
  <script src="tramas/trama.js"></script>
  <script src="logo/motor.js"></script>
  <script src="logo/dibujos.js"></script>
  <script src="logo/logo.js"></script>
</body>
```

Lo de serie es lo decidido: fondo blanco, pervinca, logo Paso y el nombre en Jost. Los atributos sirven para comparar con lo demás:

- `data-theme`: `claro` (de serie) u `oscuro`.
- `data-accent`: `pervinca` (de serie), `lima`, `azul`, `violeta` o `pera`.
- `data-logo`: `paso` (de serie), `desfase`, `mitades` y `ondas`, de `logo/dibujos.js`, o `aro`, `canto` y `luna`, de la primera ronda.
- `data-logo-letra`: la letra del nombre, una de las de `logo/logo.js`. De serie, Jost.

No hay nada que compilar. Los guiones son clásicos (sin módulos) para que la página funcione abierta desde el disco.

## Bruma

Bruma es el color que se deshace en puntos cada vez más pequeños. Quieta es el canto de las bandas y de la placa. Con movimiento es la entrada en Bruma: el color del evento ocupa una superficie desde el punto pulsado.

```html
<div class="bloque" style="position:relative; --bruma-color:var(--accent)">
  …
  <div class="bruma-canto" aria-hidden="true"></div>
</div>

<script src="tramas/bruma.js"></script>
<script>
  boton.addEventListener("click", function (e) {
    var elegir = !tarjeta.classList.contains("is-on");
    TrigloryBruma[elegir ? "entra" : "sale"](tarjeta, function () { tarjeta.classList.toggle("is-on", elegir); }, { origen: e });
  });
</script>
```

Cuándo usarla y sus medidas, en `docs/principios.md` y en la página de referencia.

## Color

- **Principal, negro** (`#101312`): el texto sobre blanco, la placa y la banda de contraste.
- **Secundario, pervinca** (`#8fa8ff`, `--accent`): el color del evento, donde el visitante actúa.
- **Terciario, lima** (`#d1ff00`, `--tertiary`): solo detalles concretos, como el segundo color de la portada del folleto. La cinta de la medalla de la web es negra (`--cinta`) con la raya fina en blanco (`--sobre-cinta`). No cambia con la versión y va poco.

## El nombre y Jost

El nombre va siempre en minúsculas completas y en Jost cursiva 600, la letra de marca (`--f-marca`). La misma letra destaca una o dos palabras clave por pantalla con la clase `destaca`, sin abusar, como la lima:

```html
<p>Medallas hechas <span class="destaca">capa a capa</span>.</p>
```

## Guiones

Hacen falta solo al tocar su fuente. Necesitan Node, sin dependencias.

- `npm run favicon`: rehace `logo/favicon.svg`.
- `npm run iconos`: rehace `iconos/iconos.js` a partir de `iconos/iconos.svg`.
- `npm run dibujos`: rehace `logo/dibujos.js` a partir de las variantes elegidas de `logo/ronda-2/`.

## De dónde sale

Es el volcado de lo que ya estaba definido en la web, con los mismos nombres de clase. Los cambios respecto a ella:

- La hoja de estilos única está partida en un archivo por componente.
- No está el logo anterior ni el panel de pruebas de la maqueta.
- El motor del logo está separado de la página, y el favicon lo usa directamente.
- Las bandas hacen de marco de su canto de puntos sin necesidad de otra clase.
