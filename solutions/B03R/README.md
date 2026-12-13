# Relevo · El tablón de casa

Una familia comparte cuatro recados. Alguien tiene que pasear a Nube, pero la correa junto a la puerta apenas dice quién va a salir. **Relevo** convierte esa pregunta en un gesto compartido. Cada recado muestra cuándo toca y quién se encarga. La televisión sirve para organizarse y el marco para acordarse de lo acordado.

## Abrir

Abre **index.html** con un navegador moderno y conserva los archivos de esta carpeta juntos. Funciona directamente desde el disco, sin instalación, compilación ni conexión. Los carteles se dibujan con Canvas 2D, la textura y el icono son locales y la tipografía procede del dispositivo. Casa Oliva y sus integrantes son ficticios.

## Probar un relevo

1. En **Un paseo con Nube**, pulsa **Me encargo**, elige a Vera y confirma. Su nombre aparecerá junto a la hora del paseo.
2. Abre **Ver relevo**. Si Vera cambia de planes, **Pasar el relevo** permite que otra persona tome su lugar. **Dejar libre el recado** lo devuelve a la familia.
3. Pulsa **Marcar como hecho**. Al abrir el recado terminado podrás reabrirlo o **Repetir mañana**. Esta última acción reutiliza la misma tarjeta, conserva la hora y deja libre el turno.
4. Usa **Dejar un recado** para publicar uno propio. El tema determina la ilustración. El día, la hora y los detalles son opcionales. El nuevo recado pasa a primer plano.
5. Las flechas del cartel cambian el recado destacado. El selector de **Más en el tablón** filtra las demás tarjetas. Cada una se abre para consultar sus detalles o actuar sobre ella.

## Pantalla compartida

**Modo marco** dedica la pantalla a un cartel y lo cambia cada 15 segundos. Mientras queden recados por hacer o en marcha, muestra esos. Cuando todos están hechos, enseña los terminados con el nombre de quien los hizo. Puedes pausar la rotación, avanzar a mano y volver con **Ver tablón**. La rotación se detiene con la pestaña oculta y comienza pausada si el dispositivo solicita movimiento reducido.

Al abrir la página en una ventana horizontal de hasta 900 × 500 píxeles, entra directamente en modo marco. En los marcos más pequeños se resumen los detalles largos. El botón de pantalla completa utiliza la función del navegador.

Con teclado, **Tab** y **Mayús + Tab** recorren los controles. **Intro** activa el botón enfocado. Con el foco en el fondo, **←** y **→** pasan de recado. Con un botón enfocado, las flechas buscan el control más cercano en esa dirección. Los campos conservan sus teclas habituales. **Escape** cierra un diálogo o sale del modo marco.

## Datos y límites

- Los recados iniciales toman la fecha local de la primera apertura. Los compromisos mantienen su fecha aunque pase el día. Repetir un recado es una decisión de la familia.
- El tablón se guarda en el almacenamiento local del navegador. La televisión y un marco independiente conservan cada uno su propia copia. Mover la carpeta, cambiar de perfil o borrar los datos del navegador puede abrir otro tablón.
- Si el navegador bloquea el almacenamiento, el tablón funciona en memoria y lo indica al pie. Los cambios duran hasta cerrar o recargar la página.
- Los cuatro nombres están predefinidos y cualquiera puede actuar por otra persona. El prototipo carece de cuentas, avisos fuera de la pantalla e integración con el mando de un fabricante concreto.
- Para restablecer deliberadamente la familia de ejemplo, elimina únicamente la entrada `relevo.casa-oliva.v1` de `localStorage` desde las herramientas del navegador y recarga. Esto descarta los recados introducidos en ese perfil.

## Comprobaciones realizadas

Se cargaron el HTML y sus recursos desde esta carpeta en el motor WebKit de macOS. Se accionaron los controles para publicar, asignar, traspasar, liberar, terminar, reabrir y repetir un recado. Se comprobó que la asignación y un recado nuevo seguían presentes tras recargar, que el filtro mostraba el estado elegido y que el formulario rechazaba un título vacío o compuesto solo por espacios.

Se comprobó la rotación y la pausa durante el intervalo real de 15 segundos con la condición de página visible simulada en la vista de prueba. También se verificaron el avance manual y el regreso al tablón con Escape.

Se revisó el diseño en ventanas de 1920 × 1080, 1280 × 800, 390 × 844, 800 × 480 y 480 × 320 píxeles. En esos tamaños se comprobó la ausencia de desplazamiento horizontal, y en los dos marcos horizontales se comprobó que el cartel inicial cabía en una pantalla. Los recursos registrados durante la carga eran locales.

La prueba se realizó con WebKit integrado. Quedan sin verificar Chrome, la pantalla completa en hardware doméstico y las teclas que emite un mando físico.
