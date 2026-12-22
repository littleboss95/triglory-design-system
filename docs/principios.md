# Principios

Lo que ya está decidido, lo que sigue a prueba y lo que no está en este repositorio. Todo sale de la web tal como estaba el 12 de diciembre de 2026. El logo, los tres colores de marca y la letra de marca se decidieron el 13 de diciembre de 2026.

## Decidido

### Logo

- **La medalla Paso**, de la segunda ronda (territorio de líneas desplazadas): rayas en diagonal que engordan con un escalón, el disco interior en pervinca y el canto fino en negro.
- **El nombre al lado, en minúsculas completas y en Jost** (`triglory`).

### Color

- **Tres colores de marca.** Negro de principal, pervinca de secundario y lima de terciario.
- **Negro** (`#101312`): la tinta sobre blanco, la placa y la banda de contraste.
- **Pervinca** (`#8fa8ff`): el color del evento (`--accent`). Sobre blanco, cuando hace de texto, baja de luz hasta `#4f64b4`.
- **Lima** (`#d1ff00`, `--tertiary`): solo detalles concretos, como el segundo color de la portada del folleto. La cinta de la medalla de la web es negra con la raya fina en blanco. No cambia con la versión y va poco.
- **Fondo blanco.** Blanco puro (`#ffffff`), no blanco roto. La tinta es casi negra (`#101312`), como un dorsal.
- **El color del evento aparece donde el visitante actúa.** Elegir piezas, pedir propuesta y la palabra subrayada del titular. El resto es tinta sobre blanco.
- **Cada color lleva sus acompañantes.** Texto encima (`--on-accent`), el color como texto (`--accent-ink`), texto de apoyo y filetes sobre él. Conservan el matiz y solo cambian de luz, lo justo para llegar al contraste.
- **La placa y el personalizador van siempre en oscuro.** Así la pieza se ve igual en todas las versiones.
- **Dos bandas rompen el blanco.** Una en el color del evento y otra de contraste. Cada una redefine la paleta, así que lo que va dentro se adapta solo.
- **Contraste.** Las trece parejas de texto y fondo que usa el sistema pasan de 4,5:1 en las diez versiones. La más justa es el texto de apoyo sobre el color del evento (4,6:1). La tabla de `docs/index.html` lo calcula en vivo.

### Letra

- **Besley** para titulares y números: una Clarendon, la letra de las placas de trofeo y de los programas de torneo.
- **Libre Franklin** para el texto.
- **Jost**, la letra de marca (`--f-marca`), en cursiva 600. Escribe el nombre, siempre en minúsculas, y destaca una o dos palabras clave por pantalla con `.destaca`, como la palabra subrayada del titular. En puntos muy concretos del texto, sin abusar, como la lima. Es una geométrica en cursiva: el contrapunto de Besley, que es recta y con remates.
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

### Bruma

- Bruma es el color que se deshace en puntos cada vez más pequeños. Es una trama más, y la que más se reconoce: úsala con ese nombre.
- **Canto en Bruma**, quieta: el borde de una banda o de la placa se funde con lo de al lado. Donde un bloque de color acaba contra la página.
- **Entrada en Bruma**, con movimiento: cuando el visitante elige algo, el color del evento ocupa esa superficie desde el punto pulsado, con el frente en puntos. Al quitarlo, se recoge hacia el mismo punto. En las tarjetas del catálogo al añadirlas.
- Una entrada por gesto, siempre como respuesta a algo que se pulsa. No en botones, que ya tienen su relleno, ni en textos, ni como adorno que se mueve solo.
- Con el color del evento sobre el relleno de la tarjeta. El canto toma el color de su bloque.
- La entrada tarda 0,93 s y la recogida 0,69 s (`--bruma-entra` y `--bruma-sale`). El frente mide 104 px, con puntos en una retícula de 11 px.
- Las tres Brumas de hoy no comparten retícula: 11 px en la entrada, 14 px en el canto de las bandas y 10 px en el de la placa. Está por decidir si se igualan.

### Movimiento

- Poco: el relleno de los botones, la pieza del hero, que se «imprime» capa a capa al cargar, la palabra marcada del titular, que cambia unas pocas veces y se queda en la última, y la entrada en Bruma al elegir una pieza.
- Con `prefers-reduced-motion` se quitan la animación de la pieza, el relleno progresivo de los botones, la entrada en Bruma (el color cambia en el acto) y el desplazamiento suave.

### Adaptación

- Cortes a 1020, 860, 620 y 460 px. El logo encoge a 560 y a 460 px.

## A prueba

- **Nombre.** Triglory o Triglorix. Aquí va Triglory.
- **Tono de la medalla del logo.** Con menos luz (de serie) o con la pervinca tal cual.
- **Favicon.** Sigue siendo la media luna en pervinca. Falta probar Paso a 16 px.
- **Lo que queda para comparar.** Siguen en el código, pero ya no salen de serie: los otros seis dibujos de logo (los tres de la primera ronda y Desfase, Mitades y Tres ondas), las otras nueve letras de `logo/logo.js` (Sofia Sans Semi Condensed era la anterior), el nombre en mayúsculas o con inicial (`data-logo-caja`), la paleta oscura Caucho y los otros cuatro colores de evento (lima, azul, violeta y pera).

## Lo que no está aquí

- **Los modelos 3D** de medallas y trofeos, su generador y los archivos de impresión.
- **El motor 3D** (three.js) del hero, del personalizador y de los iconos que giran en trama. Aquí solo están sus estilos y los colores de los materiales (`tokens/materiales.js`).
- **El comportamiento de la web** (elegir piezas, formulario, personalizador). `docs/docs.js` solo mueve lo justo para enseñar los componentes.
