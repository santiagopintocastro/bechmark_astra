# Islita

Una isla familiar para repartir el trabajo de casa y buscar un rato juntos. La familia entera comparte un cofre. No hay puntos individuales ni clasificación.

## Abrir

Abre [index.html](index.html) en un navegador moderno. Conserva los archivos de esta carpeta juntos. Funciona directamente desde el disco, sin instalar dependencias, compilar, levantar un servidor ni conectarse a Internet.

Para un marco con navegador, guarda [index.html#marco](index.html#marco) como página inicial. En una tele puedes usar la vista **Hoy** y activar la pantalla completa desde el icono de las cuatro esquinas. La pantalla completa depende del navegador.

## Una vuelta por la isla

1. **Hoy** empieza con datos ficticios. Alba ya ha recogido los juguetes. Busca a Lola, el patito que ha aparecido junto al velero. Púlsalo para sacar un tema de conversación. Cada persona que acaba sus misiones atrae un visitante distinto.
2. Pulsa un retrato en la isla para ver el reparto de esa persona, asignarle algo más o cambiarle el nombre. Pulsa una tarea para completarla, editarla, reasignarla o eliminarla. El círculo a la derecha marca y desmarca directamente.
3. Completa las tres pendientes. Abre el cofre y elegid un plan. Si no apetece, pulsa **Otro plan**. Puedes cerrar la propuesta y volver a abrir el cofre más tarde.
4. Guarda el plan en el **Diario** con una frase opcional. Hay tres recuerdos ficticios previos. Se conserva un recuerdo por día, incluso si después se desmarca o se añade una tarea. No se puede editar un recuerdo guardado.
5. En **Semana**, selecciona mañana y usa **+**. Escoge un dibujo para rellenar la misión sin teclear, o escribe un título. Selecciona la persona y guarda. La misma tarea puede compartirse asignando una copia a otra persona. El lápiz permite modificar el reparto futuro.
6. Vuelve a **Hoy** y pulsa el icono del paisaje junto al reloj. En **modo marco** las tarjetas avanzan cada nueve segundos. Alternan las misiones pendientes, el progreso y, si hay visitantes, sus preguntas. Al terminar el día aparece el tesoro o el plan guardado. Usa los controles para pausar, avanzar, retroceder o salir.

## Controles

| Entrada | Acción |
| --- | --- |
| Clic o toque | Elegir un control |
| Flechas | Mover el foco. La primera flecha en Hoy selecciona una misión |
| Enter / OK | Activar la selección |
| Esc / Atrás compatible | Cerrar el diálogo, salir del marco o volver a Hoy |
| Tab y Mayús + Tab | Recorrer los controles |
| M | Entrar en modo marco |
| F | Alternar la pantalla completa |

Los campos de texto personalizados necesitan teclado físico o virtual. Las propuestas predefinidas se pueden seleccionar con flechas y Enter. La lista se desplaza si hay más misiones de las que caben. La interfaz respeta la preferencia del sistema para reducir el movimiento.

## Qué se guarda y qué queda fuera

- El reloj y la fecha usan la hora local del dispositivo. Semana muestra hoy y los seis días siguientes. Se parte de cuatro tareas diarias con turnos rotativos. Cada edición afecta solo a la fecha elegida. Las tareas futuras se pueden preparar y se activan al llegar su día. Las pendientes del día anterior no se arrastran.
- El prototipo admite cuatro perfiles fijos, hasta ocho misiones al día y un catálogo local de seis planes. Exige al menos una misión para abrir el cofre. Todos pueden modificar el reparto. No hay cuentas ni permisos individuales.
- Los cambios se guardan en la clave `islita-v1` de `localStorage`. **La tele y el marco en dispositivos distintos tienen estados independientes.** No hay sincronización por red ni copias de seguridad. Las pestañas que comparten almacenamiento pueden recibir cambios entre sí. Para simular dos pantallas usa dos ventanas del mismo navegador y la misma ruta, una en modo marco.
- La persistencia desde archivos locales depende del navegador y del perfil. Si bloquea el almacenamiento, aparece un aviso y los cambios duran hasta recargar. Mover la carpeta, usar otra ruta o cambiar de navegador puede iniciar otra isla. Para probar de nuevo desde cero sin borrar tu progreso, abre una sesión privada nueva.
- Hace falta un dispositivo con navegador y JavaScript. Un marco limitado a fotografías no puede ejecutar la aplicación. No se controla la suspensión del dispositivo. El funcionamiento de OK, Atrás, el teclado virtual y la pantalla completa depende de cada televisor.

## Comprobaciones realizadas

Pruebas con Chrome de escritorio sin interfaz y Playwright, abriendo el archivo local. Se inspeccionaron capturas en horizontal y vertical, incluidas 1280 × 720, 1440 × 900, 800 × 480, 768 × 1024 y 390 × 844. También se comprobó el ajuste a 1920 × 1080. En móviles estrechos puede hacer falta desplazamiento vertical.

Se probaron la navegación direccional, el marcado y desmarcado, el cambio de nombre, los duplicados, la creación, edición y eliminación, las preguntas, la apertura del cofre, el cambio de plan, el guardado y la recarga del diario. Se comprobó el modo marco, su pausa y la entrada a pantalla completa. Con el navegador sin red y el reloj simulado se probó el paso del 31 de diciembre al 1 de enero conservando una tarea futura. También se vació un día y se volvió a añadir una misión. No se ha probado en televisores, mandos o marcos físicos ni en otros motores de navegador.

## Recursos

Las ilustraciones, retratos, animales e iconos se dibujan mediante SVG en `island.js` y `art.js`. Las reglas, la persistencia y las vistas están en `app.js`. El estilo y la adaptación de pantalla están en `style.css`. Tipografía Figtree de The Figtree Project Authors, distribuida localmente mediante Fontsource bajo [SIL Open Font License 1.1](fonts/LICENSE).
