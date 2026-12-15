---
title: "Mitad del camino: 460.800 partidas jugadas"
date: "2026-08-14"
announcement: "La ronda 480 cerró exactamente la mitad del campeonato. Qué mostró medio millón de partidas — y por qué la disposición clásica quedó en el puesto 562 de 960."
draft: false
---

**La ronda 480 está jugada y queda atrás exactamente la mitad del camino.** Son 460.800 partidas de 921.600.

El resumen más breve posible: **la posición con la que empieza cualquier partida clásica ocupa el puesto 562 de 960.** Por debajo de la media.

### Para qué todo esto

En el ajedrez clásico hay una sola posición inicial, y alrededor de ella creció durante siglos la teoría de aperturas. En el ajedrez de Fischer hay 960 posiciones, pero ambos bandos reciben la misma —en espejo— y nadie elige: se juega la que salió.

Nos interesaba una pregunta que ninguno de los dos formatos responde: **¿cuánto importa realmente la disposición inicial?**

Para averiguarlo hay que desatar a los bandos. Que blancas y negras elijan su formación de manera independiente. Entonces cada disposición juega contra todas las demás y recibe una valoración honesta.

### Cómo está montada la tanda

Un esquema sin trucos:

*   motor **Stockfish 15.1**, la misma versión durante todo el torneo — de lo contrario las primeras rondas no podrían compararse con las últimas
*   control de tiempo de **2 segundos por jugada** para ambos bandos
*   **16 partidas simultáneas**, 3–4 rondas al día
*   cada una de las 960 disposiciones juega con blancas y con negras — por eso la tabla tiene 1.920 participantes
*   ningún emparejamiento se repite: cada combinación «disposición de blancas contra disposición de negras» se juega exactamente una vez

El proyecto es abierto de principio a fin. Se puede levantar una copia propia, cambiar el control de tiempo y obtener números propios.

### Las salvedades, por donde es más honesto empezar

**Dos segundos por jugada es un control rápido.** Todas las conclusiones de abajo valen para él. Con un control largo el cuadro puede cambiar: habría más tablas y la distancia entre disposiciones probablemente se estrecharía.

**Cada emparejamiento se jugó una vez.** Las medias por disposición son fiables: detrás de cada una hay 480 partidas. En cambio, una casilla suelta —«esta disposición contra aquella»— es un único resultado, y de ahí no se puede concluir nada.

### A las blancas les va mejor aquí que en el ajedrez corriente

De 460.800 partidas las blancas ganaron **121.579**, las negras **52.153**, y **287.067** terminaron en tablas.

Las blancas ganan más del doble de veces. En puntos son 57,5 % frente a 42,5 %. En el ajedrez clásico la ventaja de la primera jugada se estima de forma más modesta, en torno al 54–55 %.

Por qué aquí es mayor no tenemos una explicación comprobada. Una conjetura plausible: al ser independientes las formaciones, a las negras les toca a menudo una desafortunada y las blancas tienen algo que aprovechar. Pero es una conjetura, no una conclusión.

Eso sí, no hay nada a lo que achacar la diferencia: en ambos bandos juega el mismo programa con el mismo tiempo por jugada. Ni cansancio, ni nervios, ni rivales de fuerza distinta.

### La disposición pesa mucho más de lo que suele creerse

Se da por hecho que en el ajedrez de Fischer todas las posiciones iniciales son más o menos equivalentes. No lo son. Estas son la mejor y la peor disposición con blancas:

![764 — 81,9 % de los puntos, primer puesto](/img/w/RKNNBRQB.png#320x40)

![374 — 32,8 % de los puntos, último puesto](/img/w/NRBBKRNQ.png#320x40)

La primera se lleva más de ocho puntos de diez; la segunda, poco más de tres. El mismo programa, el mismo tiempo por jugada. Lo único que cambia es el orden de las piezas en la primera fila.

Con negras el cuadro es el mismo:

![386 — 67,1 % de los puntos, primer puesto](/img/b/bqrbnnkr.png#320x40)

![246 — 19,6 % de los puntos, último puesto](/img/b/nrbbkqnr.png#320x40)

### Las negras tienen derecho a elegir — y pesa más que la primera jugada

Puesto que cada bando elige su formación por su cuenta, surge la pregunta: ¿qué vale más, el derecho a la primera jugada o una buena elección?

La primera jugada da unos 15 puntos de diferencia por cada cien partidas. Entre una disposición afortunada y una desafortunada hay unos 50. **El triple.**

Lo que eso significa sobre el tablero:

*   contra la disposición más fuerte de las negras las blancas sacan solo un **32,9 %**, es decir, quedan en pérdida
*   una de cada cinco disposiciones con negras gana de media, incluso jugando en segundo lugar

Dicho llanamente, aquí la ventaja de las blancas no se entrega automáticamente. Las negras, si eligen con cabeza, se la quedan.

### La disposición de siempre es un mediocampista sólido

Justo aquella con la que empieza cualquier partida clásica:

![La disposición clásica con blancas](/img/w/RNBQKBNR.png#320x40)

![La disposición clásica con negras](/img/b/rnbqkbnr.png#320x40)

Con blancas es la 549 de 960; con negras, la 574; y en la tabla conjunta, la **562**. Por debajo de la media en ambos casos.

Resulta que toda la teoría de aperturas que la humanidad escribió durante siglos creció alrededor de una formación objetivamente inferior a más de la mitad de las restantes.

### Una buena formación es buena con los dos colores

Si una disposición es fuerte, lo es al margen del color. La disposición 386 es segunda con blancas y primera con negras. La 764 es primera con blancas y cuarta con negras. Y así por toda la tabla: el puesto de una disposición con un color casi siempre predice su puesto con el otro.

Aquí está la 386 en ambos papeles. Cada fila se muestra desde el lado de su propio jugador, por eso las imágenes parecen invertidas: es una única y misma disposición.

![386 con blancas, vista desde el lado de las blancas](/img/w/BQRBNNKR.png#320x40)

![386 con negras, vista desde el lado de las negras](/img/b/bqrbnnkr.png#320x40)

### El secreto de las disposiciones fuertes es el rey junto al borde

Miramos qué tienen en común las mejores. La clave resultó ser el rey — y la disposición hay que leerla **desde el lado de su propio jugador**, no por las letras del tablero. Lo que importa no es en qué columna está una pieza, sino qué forma adopta la formación junto a su propio borde.

Si el rey está al lado de una torre de esquina —da igual junto a qué borde—, la disposición saca de media 65 puntos de cien. Si el rey está en el centro, 55.

La razón es sencilla. En el ajedrez de Fischer el rey debe estar entre las torres. Por tanto, si ha ocupado la columna vecina a una esquina, forzosamente hay una torre en esa misma esquina: el enroque está prácticamente hecho antes de la primera jugada. Una posición así no necesita gastar tiempo en colocar a su rey, puede jugar de inmediato.

A partir de ahí la forma se precisa y el resultado sube por escalones:

*   torre en la esquina, rey al lado — **65,3** puntos de cien (216 disposiciones)
*   más dos caballos a continuación — **73,8** (16 disposiciones)
*   más un alfil en la esquina lejana — **78,8** (8 disposiciones)

Tres disposiciones de las diez primeras con blancas están construidas exactamente así. Fíjese en el comienzo: torre, rey, dos caballos — y un alfil que se va a la esquina lejana.

![764 — 1.er puesto](/img/w/RKNNBRQB.png#320x40)

![768 — 3.er puesto](/img/w/RKNNRQBB.png#320x40)

![752 — 10.º puesto](/img/w/RKNNQRBB.png#320x40)

Con negras funciona exactamente la misma forma, solo que hay que contarla desde la octava fila. Los escalones son los mismos: 50,5 puntos de cien, luego 59,1, luego 63,7.

De ahí un efecto curioso en el sitio: las primeras filas de las tablas de blancas y de negras se ven **iguales**. La disposición líder con negras es el espejo de la líder con blancas, y la tira de cada jugador se muestra desde su lado del tablero. Los dos reflejos se anulan y queda la misma imagen.

Pero no concluya de ahí que los reyes más fuertes prefieren flancos distintos. La disposición 764 jugada con negras está cuarta con 65,5 puntos frente a los 67,1 de la primera: una diferencia menor que el margen de error. Cuál de los dos gemelos ocupa la fila superior lo decide el azar, no una propiedad de la posición.

### Qué aspecto tiene el encuentro de los dos líderes

Pongamos la disposición más fuerte con blancas contra la más fuerte con negras y miremos ya no la tira, sino el tablero entero.

![La posición vista por las blancas](/img/board-white.png#400x400)

![La misma vista por las negras](/img/board-black.png#400x400)

Las dos imágenes coinciden. No es la misma insertada dos veces: la posición tiene **simetría de rotación**. Gire el tablero 180° y pasa a sí mismo, solo que con los colores intercambiados. La torre de a1 va al lugar de la torre de h8, el rey de b1 al lugar del rey de g8, y así las dieciséis piezas.

Y es una simetría de otro tipo que la clásica. Allí la posición es simétrica por reflejo respecto al centro del tablero: la dama está justo enfrente de la dama, el rey enfrente del rey. Aquí las piezas no se miran entre sí: la dama blanca está en g1 y la negra en b8, en diagonal a través de todo el tablero. Los reyes también se fueron a bordes opuestos.

Es decir, cuando se encuentran dos formaciones igual de fuertes, resulta una posición de naturaleza radicalmente distinta de la que se estudia desde hace quinientos años.

### El error que cometimos por el camino

Al principio nos alegró otra observación. Lea la mejor disposición con blancas, **RKNNBRQB**, de derecha a izquierda y obtendrá **BQRBNNKR**, que es la mejor disposición con negras. Y la pareja siguiente también coincidía.

Parecía un descubrimiento. Resultó ser simetría.

Refleje el tablero de izquierda a derecha: la columna a pasa a ser h, la b pasa a ser g. Las reglas del ajedrez no cambian por ello, el enroque sigue siendo posible hacia ambos lados. Por tanto la disposición conserva exactamente la misma fuerza, solo que del revés. Y dado que las 960 disposiciones junto con sus reflejos forman un único conjunto, la igualdad de los gemelos se obtiene sola: ahí no hay nada que descubrir.

En cambio salió a la luz algo más interesante. **Las 960 disposiciones se reparten en exactamente 480 parejas especulares**, y ninguna coincide consigo misma. O sea, las posiciones iniciales estratégicamente distintas en el ajedrez de Fischer no son 960 sino la mitad: cada una existe en dos ejemplares reflejados.

![764 — 1.er puesto con blancas](/img/w/RKNNBRQB.png#320x40)

![386 — su espejo y 2.º puesto](/img/w/BQRBNNKR.png#320x40)

### Por qué se puede confiar en estas cifras

Del error salió provecho.

Los gemelos especulares están obligados a ser iguales en esencia. Por tanto su discrepancia real es una medida pura del azar: cuánto «ruido» tiene el resultado con 480 partidas. Lo medimos: menos de cuatro puntos por cada cien partidas de media, mientras que entre dos disposiciones cualesquiera son más de diez.

Y la distancia entre la mejor y la peor disposición es de casi cincuenta puntos por cien. Quince veces el ruido.

Las diferencias entre disposiciones son reales. No es azar de muestreo.

### Qué viene después: chess.band

El torneo de motores es la mitad del plan. La otra mitad consiste en dejar que elijan disposición personas de carne y hueso. Ahora estamos preparando la plataforma de juego **chess.band** y justo hemos topado con una bifurcación que nos gustaría discutir.

La disposición se puede elegir de tres maneras, y de eso depende todo el juego.

**Elección cerrada.** Ambos eligen en secreto, en la primera jugada se descubren las disposiciones y a partir de ahí es ajedrez corriente. Cada cual juega siempre su propia formación, pero a ciegas: hace falta una disposición sólida contra todo a la vez.

**Elección abierta.** Las blancas se colocan y lo enseñan, las negras responden. Es lo más cercano al ajedrez clásico, donde las blancas anuncian la apertura y las negras eligen la respuesta. Aparece una preparación real contra el rival, pero las negras pierden parte de su libertad: hay que jugar no lo que a uno le gusta, sino lo que conviene contra lo que acaba de ver.

**Niebla de guerra.** La disposición del rival queda oculta toda la partida: en lugar de sus piezas usted ve peones corrientes y se entera de dónde está la dama solo cuando ella se manifiesta. Hay que explorar, pagando la información con tiempos.

La bifurcación no es cosmética. De las cifras de arriba se ve que el derecho a responder en segundo lugar es una ventaja, y no pequeña. En el modo abierto pasará a las negras, y la única duda es si compensa la ventaja de la primera jugada o se pasa de largo de la igualdad. Todavía no tenemos una respuesta exacta.

**Una pregunta para usted.** ¿Qué resulta más interesante como juego: la elección cerrada, donde cada uno tira de lo suyo, o la abierta, donde el segundo responde al primero? ¿Y no matará el modo abierto la variedad — no acabará todo reducido a un par de dúos memorizados de «elección y respuesta»?

### Qué viene después en el torneo

Por delante quedan otras 480 rondas y otras 460.800 partidas. Ahora mismo el torneo está en pausa, justo en la mitad de la distancia, mientras decidimos el formato de la plataforma.

Todo está abierto: la clasificación y los resultados se pueden consultar en el sitio, y cualquier partida se puede analizar con el motor directamente en el navegador.

👉 Comentar y seguir el experimento: [t.me/Chess960v2](https://t.me/Chess960v2)
