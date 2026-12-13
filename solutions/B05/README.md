# Sobremesa

Un temporizador compartido para dejar los móviles en una cesta durante una comida, una pausa o el último rato del día. Basta con que una persona prepare el acuerdo en un ordenador o en uno de los móviles. Cada momento incluye una propuesta de conversación o actividad.

## Abrir en casa

Abre **index.html** con doble clic en un navegador moderno con JavaScript habilitado. Mantén en la misma carpeta los archivos `estilo.css`, `app.js` e `ilustracion.js`. Puedes desconectar internet antes de abrirlo. El dibujo, los iconos y el sonido se generan localmente. La aplicación no requiere instalación, cuentas ni servidor.

## Probar el recorrido

1. Abre **Historial** en un perfil que nunca haya utilizado el prototipo. Aparecerá la invitación a preparar el primer rato.
2. En **Mi espacio**, elige **Una pausa** y **10 min**. Comprueba que **Vuestro acuerdo** muestra ese momento, su duración y la propuesta para compartir.
3. Pulsa **Empezar el rato**. Si quieres oír el final, activa **Aviso sonoro** cuando esté disponible. Dejad los móviles en la cesta. Podéis usar el contador sin mantener la pantalla encendida.
4. Al cabo de un minuto, recarga la página. Si el navegador admite almacenamiento local, el contador recupera el rato en curso. Pulsa **Terminar antes**, selecciona **Repetiríamos** y pulsa **Guardar el rato**. El historial mostrará el tiempo transcurrido, el pactado y la impresión.
5. Para probar el final natural, empieza otro rato de 10 minutos y vuelve después de que venza. Se mostrará **Tiempo cumplido**. Guarda sin elegir una impresión. Incluso si vuelves mucho más tarde, el registro contará como máximo los 10 minutos pactados.

## Datos y límites

- Los tres momentos y sus propuestas son ejemplos ficticios. El historial empieza vacío. Cada registro procede de una sesión iniciada en ese navegador. Guarda momento, duración pactada, inicio, fin y, opcionalmente, una impresión de la lista. No se piden nombres.
- El contador calcula la diferencia con la hora de finalización. Cambiar manualmente el reloj del dispositivo puede alterar la medición. El tiempo registrado corresponde al temporizador. Solo la familia sabe si dejó los móviles en la cesta.
- El historial y el rato pendiente se conservan en `localStorage` bajo la clave `sobremesa.local.v1`. Usa un mismo navegador, perfil, ruta de archivo y pestaña. El almacenamiento de archivos locales depende del navegador. Mover la carpeta, usar navegación privada o borrar los datos puede hacer que pierdas acceso al historial. Si el almacenamiento falla, aparece un aviso y la sesión funciona en memoria hasta cerrar o recargar.
- El sonido es opcional, se activa durante el rato y necesita volumen. Un navegador suspendido o cerrado no puede garantizar el aviso. Al recargar hay que volver a activarlo. La hora de fin sí se recupera al volver si el guardado local está disponible.
- La aplicación funciona en un dispositivo compartido. Carece de sincronización entre dispositivos, bloqueo de aplicaciones y medición del uso real del móvil.

## Comprobaciones realizadas

Se comprobó la sintaxis de ambos archivos JavaScript con Node y se analizaron los identificadores, las referencias a iconos y los enlaces a archivos locales del HTML. Se ejecutó la lógica de la aplicación con reloj, almacenamiento y elementos de interfaz simulados en Node. Se comprobaron la selección de momento y duración, la recuperación de una sesión, el fin anticipado con valoración, el vencimiento del plazo, la conservación del historial y el funcionamiento en memoria.

El entorno bloqueó el arranque de Chrome y la solicitud de permiso para ejecutarlo falló. El recorrido visual, el manejo táctil y la reproducción audible quedan pendientes de comprobación en un navegador real.
