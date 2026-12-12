# Triglory Design System

Sistema de diseño de Triglory: los fundamentos visuales y los componentes con los que se construyen la web y el resto de piezas de la marca.

## Verlo

Abre `docs/index.html` en el navegador. La página está hecha con el propio sistema y enseña todo en uso: color, letra, logo, componentes, tramas, dibujos y materiales. Arriba se cambia de fondo y de color del evento.

La versión también se puede pedir en la dirección: `docs/index.html?v=oscuro-pervinca&logo=luna`.

Los criterios y lo que sigue a prueba están en [`docs/principios.md`](docs/principios.md).

## Qué hay

| Carpeta | Contenido |
| --- | --- |
| `tokens/` | `tokens.css`: letra, medidas, radios, dos fondos y cinco colores de evento. `materiales.js`: filamentos y metales de las piezas. |
| `css/` | `triglory.css` lo trae todo. `base.css`, un archivo por componente en `componentes/` y `trama.css`. |
| `logo/` | `motor.js` dibuja la medalla en trama de líneas, `logo.js` la pone con el nombre en la página y `favicon.mjs` saca el favicon. |
| `tramas/` | `trama.js` pinta las tramas de líneas y de puntos en lienzos. `datos.js` son los mapas de tono de las figuras. |
| `iconos/` | `iconos.svg`: los 28 dibujos a línea. `iconos.js` los mete en la página. |
| `docs/` | La página de referencia y los principios. |

## Usarlo en una página

```html
<html lang="es" data-theme="claro" data-accent="lima">
<head>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Besley:wght@500..900&family=Libre+Franklin:wght@400..800&display=swap">
  <link rel="stylesheet" href="css/triglory.css">
</head>
<body>
  <script src="iconos/iconos.js"></script>
  <a class="marca" href="/" aria-label="Triglory, inicio"><b>Triglory</b></a>
  …
  <script src="tramas/datos.js"></script>
  <script src="tramas/trama.js"></script>
  <script src="logo/motor.js"></script>
  <script src="logo/logo.js"></script>
</body>
```

- `data-theme`: `claro` o `oscuro`.
- `data-accent`: `lima`, `azul`, `violeta`, `pervinca` o `pera`.
- `data-logo`: `aro`, `canto` o `luna`.

No hay nada que compilar. Los guiones son clásicos (sin módulos) para que la página funcione abierta desde el disco.

## Guiones

Hacen falta solo al tocar su fuente. Necesitan Node, sin dependencias.

- `npm run favicon`: rehace `logo/favicon.svg`.
- `npm run iconos`: rehace `iconos/iconos.js` a partir de `iconos/iconos.svg`.

## De dónde sale

Es el volcado de lo que ya estaba definido en la web, con los mismos nombres de clase. Los cambios respecto a ella:

- La hoja de estilos única está partida en un archivo por componente.
- No está el logo anterior ni el panel de pruebas de la maqueta.
- El motor del logo está separado de la página, y el favicon lo usa directamente.
- Las bandas hacen de marco de su canto de puntos sin necesidad de otra clase.
