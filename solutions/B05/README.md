# Un rato

Una herramienta para que quienes viven juntos reserven un momento del día sin mirar el móvil. El acuerdo es compartido y voluntario. No hay cuentas, clasificaciones ni datos precargados de personas.

## Abrir

Abre **index.html** con doble clic en un navegador moderno con JavaScript. Mantén en la misma carpeta `app.js`, `style.css` y `sobremesa.svg`. No hace falta instalar nada, compilar, conectarse a internet ni configurar claves. La ilustración es local y el navegador sintetiza el sonido.

## Una primera prueba en casa

1. Elegid algo que ya ocurra casi todos los días, por ejemplo, recoger la mesa después de cenar. Probad **Charlar** durante **10 min**. Cambiad la pregunta con **Otra idea** hasta encontrar una que os apetezca.
2. Pulsad el lápiz junto a «Móviles» para acordar dónde dejarlos. Si alguien debe atender una llamada, mantened el timbre activo. Con **Imprimir acuerdo** podéis preparar una tarjeta para la nevera y completar a mano cuándo repetirlo.
3. En **Cómo funciona** (el signo de interrogación en pantallas pequeñas) podéis probar el sonido. Usad, si es posible, un ordenador con volumen. Activad el aviso, pulsad **Empezar**, leed la propuesta y apartad la pantalla. Dejad los móviles en el sitio acordado.
4. Al acabar, elegid **Sin móvil**, **A ratos** o **Hoy no pudo ser**. También podéis salir sin guardar. Si cuesta, acortad el siguiente rato o cambiad de actividad. Tras varios días, mirad el historial juntos y decidid qué merece la pena repetir.

## Recorrido de comprobación manual

- En **Otro plan** escribid «Hacer un dibujo». En **Otro** probad con 0 y después con 1. Solo se admiten minutos enteros de 1 a 180.
- Iniciad el minuto, pausad unos segundos, recargad en la misma pestaña y comprobad que sigue pausado si hay almacenamiento disponible. Pulsad **Reanudar**. Al llegar a cero debería aparecer la valoración. Si elegís **Sin móvil**, el total semanal debe aumentar en un rato y un minuto.
- Iniciad otro rato, pulsad **Terminar antes** y volved al reloj. Terminad de nuevo y elegid **Terminar y valorar** y **A ratos**. Debe quedar una entrada con el tiempo transcurrido, sin aumentar el total. **Descartar rato** deja el historial intacto.
- En **Historial**, cancelad el borrado y después confirmadlo. Solo se borra el historial. El plan y las preferencias permanecen.

## Qué se guarda y qué no se puede medir

- La web no bloquea aplicaciones ni observa dispositivos. El total expresa tiempo compartido declarado por la familia. No mide la reducción real del uso diario ni multiplica los minutos por personas.
- El resumen cuenta desde el lunes a medianoche, según la hora local de finalización. Suma los minutos completos de cada rato marcado **Sin móvil**, excluyendo pausas. Un rato confirmado de menos de un minuto suma un rato y cero minutos. El historial y el resumen usan las últimas 100 entradas.
- Se usa `localStorage` con la clave `un-rato-v1` para preferencias, texto del plan y ubicación, sesión actual e historial. Usad una sola pestaña. No hay sincronización ni protección frente a otras personas que compartan el navegador. Evitad datos sensibles. Para restablecer todo, eliminad los datos locales de la página en el navegador.
- El almacenamiento de archivos locales depende del navegador, la ruta y el modo privado. Si falla, la página avisa y funciona en memoria mientras se mantenga abierta.
- El reloj usa la hora del dispositivo. Modificarla puede alterar el cálculo. La suspensión, el cierre de la pestaña o las políticas de audio pueden retrasar o impedir el aviso. Si recargáis en marcha, pulsad **Reactivar aviso**. Con datos guardados, al volver se recalcula el tiempo pendiente o se muestra la valoración. No hay alarmas del sistema.

## Verificación realizada

Se comprobó la sintaxis con Node y se ejecutó la lógica con reloj, almacenamiento y elementos de página simulados. Las comprobaciones cubrieron personalización, límites de tiempo, pausa, recarga, final automático y anticipado, descarte, valoración, cambio de semana, borrado y contenido de la tarjeta. Se revisó también la estructura del HTML y se analizó el SVG como XML.

El entorno bloqueó el arranque de Chrome. Quedan sin verificar en un navegador real la presentación, las interacciones nativas, el sonido, la persistencia en archivo local y la impresión.
