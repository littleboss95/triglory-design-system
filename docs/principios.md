# Principios

Lo que ya está decidido, lo que sigue a prueba y lo que no está en este repositorio. Todo sale de la web tal como estaba el 12 de diciembre de 2026.

## Decidido

### Color

- **Fondo blanco.** Blanco puro (`#ffffff`), no blanco roto. La tinta es casi negra (`#101312`), como un dorsal.
- **El color del evento aparece donde el visitante actúa.** Elegir piezas, pedir propuesta, la palabra subrayada del titular y la cinta de la medalla. El resto es tinta sobre blanco.
- **Cada color lleva sus acompañantes.** Texto encima (`--on-accent`), el color como texto (`--accent-ink`), texto de apoyo y filetes sobre él. Conservan el matiz y solo cambian de luz, lo justo para llegar al contraste.
- **La placa y el personalizador van siempre en oscuro.** Así la pieza se ve igual en todas las versiones.
- **Dos bandas rompen el blanco.** Una en el color del evento y otra de contraste. Cada una redefine la paleta, así que lo que va dentro se adapta solo.
- **Contraste.** Las once parejas de texto y fondo que usa el sistema pasan de 4,5:1 en las diez versiones. La más justa es el texto de apoyo sobre el color del evento (4,6:1). La tabla de `docs/index.html` lo calcula en vivo.

### Letra

- **Besley** para titulares y números: una Clarendon, la letra de las placas de trofeo y de los programas de torneo.
- **Libre Franklin** para el texto.
- **La letra de marca** (`--f-marca`) escribe el nombre, siempre en minúsculas, y destaca una o dos palabras clave por pantalla con `.destaca`, como la palabra subrayada del titular. Es una geométrica algo estrecha en cursiva: el contrapunto de Besley, que es ancha y recta.
- Nada de grotesca ancha con monoespaciada.
- Siete tamaños, de 13 px a un titular que crece con la pantalla hasta 70 px.

### Forma

- **Sin sombras.** Las cosas se separan con filetes: fino (`--line`, 1 px) entre filas, fuerte (tinta, 2 px) para abrir una lista o cerrar un recuadro principal y de 1,5 px en campos y controles.
- **Redondez mínima.** 6 px en lo que se pulsa o se rellena y 10 px en los recuadros.
- **Botones con borde de 1 px.** Al pasar el ratón se llenan de izquierda a derecha en 0,35 s y se vacían al salir.
- **Tamaño de lo que se pulsa.** Los botones miden 48 px de alto y los controles, entre 40 y 46 px. Las pastillas de enlace se quedan en 36 px.
- **Foco visible.** Contorno de 3 px en el color como texto, separado 2 px.

### Texto

- Castellano de España.
- Textos de apoyo cortos, de una frase.
- El texto de apoyo va debajo del titular, nunca al lado.
- Sin coma antes de «y».

### Tramas

- El lenguaje gráfico sale de la imprenta: el semitono. Una imagen pasa a un solo color con líneas o puntos que engordan donde hay más tono.
- Líneas para las figuras y para el logo. Puntos para la placa, para sus cantos y para el canto de las bandas.
- Toman el color del CSS, así que siguen a la versión de color.

### Movimiento

- Poco: el relleno de los botones, la pieza del hero, que se «imprime» capa a capa al cargar, y la palabra marcada del titular, que cambia unas pocas veces y se queda en la última.
- Con `prefers-reduced-motion` se quitan la animación de la pieza, el relleno progresivo de los botones y el desplazamiento suave.

### Adaptación

- Cortes a 1020, 860, 620 y 460 px. El logo encoge a 560 y a 460 px.

## A prueba

- **Nombre.** Triglory o Triglorix. Aquí va Triglory.
- **Logo.** Tres dibujos de medalla (aro y núcleo, canto y media luna) y dos tonos para la medalla (con menos luz o tal cual). De serie sale el aro. Hay una segunda ronda de dibujos en `logo/ronda-2/hoja.html`: circulares y a dos tintas, en cuatro territorios (soles, líneas desplazadas, eclipses y tres). Cuatro de ella están ya en el selector: Paso, Desfase, Mitades y Tres ondas.
- **Letra de marca.** La referencia es Meriko en cursiva seminegra, que es de pago. De serie va Sofia Sans Semi Condensed en cursiva 700, la libre que más se le parece en la forma (a y g de un solo ojo, redondas). Algo estrecha y no estrecha del todo: al lado de Besley, la estrecha queda flaca. Hay otras nueve para comparar en `logo/logo.js`.
- **Fondo y color del evento.** Dos fondos (Blanco y Caucho) y cinco colores (lima, azul, violeta, pervinca y pera). De serie, blanco con lima.
- **Favicon.** Ya es la media luna en pervinca.

## Lo que no está aquí

- **Los modelos 3D** de medallas y trofeos, su generador y los archivos de impresión.
- **El motor 3D** (three.js) del hero, del personalizador y de los iconos que giran en trama. Aquí solo están sus estilos y los colores de los materiales (`tokens/materiales.js`).
- **El comportamiento de la web** (elegir piezas, formulario, personalizador). `docs/docs.js` solo mueve lo justo para enseñar los componentes.
