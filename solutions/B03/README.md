# Casa Brisa

Panel familiar con una costa mediterránea dibujada en SVG. Todos los datos son ficticios. El navegador genera el paisaje y los retratos con código local.

## Arranque

Desde la raíz del repositorio, con Python 3 instalado, ejecuta

```sh
python3 -m http.server 8034 --bind 127.0.0.1 --directory solutions/B03
```

Abre [Casa Brisa](http://127.0.0.1:8034/). No requiere instalación, compilación ni conexión a Internet. Para detener el servidor, pulsa Ctrl+C.

## Comprobación rápida

- Selecciona el jueves 15 en la agenda. Debe aparecer «Excursión del cole». Pulsa **Hoy** para volver al miércoles.
- En la primera visita, marca «Regar las plantas». El contador pasa de 2 a 3 tareas hechas y la barra avanza.
- Pulsa **+**, elige una persona y escribe una nota. Al recargar, la nota y la tarea deben conservarse si el navegador permite almacenamiento local.
- Prueba las flechas y Enter, o Tab y Enter. En una ventana estrecha los paneles se apilan. El botón superior derecho activa la pantalla completa en navegadores compatibles.

## Límites de la demo

La agenda recorre una sola semana de mayo. El reloj avanza desde las 08:42 en cada carga. La fecha, el tiempo y los sensores del salón permanecen fijos. Las notas y tareas se guardan en este navegador, sin sincronización. Las notas adicionales se consultan desplazando el panel de mensajes. Se recomienda un navegador moderno con soporte para elementos dialog y CSS Grid.
