# Órbita · Panel familiar

La estación doméstica de la familia Vega reúne la agenda, el tiempo exterior, las condiciones del salón, las tareas y los mensajes. Desde el observatorio se pueden recorrer tres paisajes planetarios dibujados mediante código.

## Abrir la demo

Desde la raíz del repositorio, ejecuta:

```sh
python3 -m http.server 8173 --bind 127.0.0.1 --directory solutions/B03
```

Abre [Órbita en el navegador](http://127.0.0.1:8173/). Todos los recursos están incluidos. El servidor solo entrega archivos estáticos.

## Comprobación básica

1. Cambia la agenda de **Hoy** al 15 de octubre. Los tres planes del martes dan paso a los dos del miércoles.
2. Pulsa la flecha derecha del observatorio. Aparece **Cumbres de Nereida**.
3. En una sesión nueva, completa **Regar las plantas**. El progreso pasa de 1/3 a 2/3.
4. Pulsa **+** en Mensajes, escoge un remitente y publica una nota. Al recargar, la nota y el estado de las tareas se conservan.
5. Prueba las flechas y **Enter** para navegar por los controles. **Tab** también recorre el panel. El icono de la cabecera activa la pantalla completa en navegadores compatibles.

## Alcance

La hora simulada arranca el 14 de octubre de 2025 a las 18:42 en cada carga. La agenda contiene planes del 12 al 18 de octubre. El tiempo exterior y los sensores muestran lecturas ficticias fijas. Cada navegador conserva sus propios mensajes y tareas en el almacenamiento local. Si el navegador bloquea ese almacenamiento, los cambios duran hasta la siguiente recarga.

Se comprobaron la sintaxis JavaScript, las referencias a archivos locales, los SVG y las respuestas del servidor estático con peticiones en memoria. Una prueba con DOM simulado verificó el reloj, los cambios de día y paisaje, las tareas y la persistencia de los mensajes. La revisión visual del panel completo en Chrome quedó pendiente por el bloqueo del entorno.
