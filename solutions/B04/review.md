# B04 — Memoria local con reutilización controlada

**Decisión.** Sustituir el índice global por un registro por proyecto y un catálogo común de lecciones aprobadas. Basta buscar por texto y etiquetas. Los trabajadores proponen observaciones, el coordinador consulta y una persona designada autoriza la publicación entre proyectos.

## Fallos por prioridad

| Prioridad | Fallo y consecuencia |
|---|---|
| P0 | Con un índice común, una consulta de B puede recuperar un incidente privado de A. Pasar la traza al prompt expone credenciales y permite que instrucciones incrustadas influyan en el coordinador. |
| P0 | Si una herramienta admite efectos irreversibles, repetir una operación tras perder su respuesta puede duplicar un pago. Registrar solo éxitos oculta tanto la incertidumbre como los intentos fallidos. |
| P1 | La similitud recupera también consejos falsos o válidos para otra versión. Si tres trabajadores copian el mismo informe, el coordinador puede interpretar un único error como consenso. |
| P1 | Conservar entradas indefinidamente mantiene secretos expuestos y vuelve a recomendar procedimientos retirados. |

## Alternativa mínima

El servicio de memoria fija el proyecto según la identidad autenticada y comprueba permisos antes de buscar o leer por identificador. Cada trabajador solo añade candidatos en su ámbito. Los prompts reciben resúmenes con campos permitidos. Las trazas imprescindibles quedan aparte, con acceso restringido y plazo de borrado. El contenido recuperado se trata como dato y carece de autoridad para ordenar acciones.

Cada candidato conserva origen primario, identificador del evento, contexto y versión, fecha, resultado y evidencia local. Las copias heredan el origen y cuentan una sola vez. Si el origen es incierto, queda pendiente de revisión. Un acierto de búsqueda solo propone una pista. Para aceptar una lección se exige evidencia contrastable en el contexto aplicable y se registran responsable, límites y caducidad. Una contradicción reabre la revisión. Para compartirla, el responsable redacta una regla general y comprueba que ejemplos, nombres y referencias no revelen el proyecto. Solo esa versión aprobada entra en el catálogo.

El registro de acciones conserva la intención antes de ejecutar y distingue éxito, fallo y resultado desconocido. Ante una respuesta perdida, se consulta el estado de la operación. Solo se reintenta automáticamente si la repetición es segura, por ejemplo con una clave de idempotencia garantizada por el destino. Un efecto incierto sin esa garantía requiere conciliación humana.

Caducar, sustituir o revocar una lección la excluye de las consultas. Al borrar la fuente se revisan sus derivados, se retiran las publicaciones afectadas y se purgan las copias de búsqueda.

## Criterios de aceptación

- Sembrar un secreto en A. Desde B, la búsqueda y la lectura directa deben ocultarlo. El prompt de A tampoco recibe la traza.
- Copiar un informe tres veces debe producir un solo origen. Un candidato similar sin validar o de versión incompatible nunca figura como recomendación aprobada.
- Publicar una regla depurada permite recuperarla desde B sin referencias privadas. Revocarla impide recuperarla de nuevo. Adelantar el reloj más allá de la caducidad produce el mismo efecto.
- Simular un fallo y después una pérdida de respuesta tras un cargo sin idempotencia. Ambos intentos quedan registrados con resultados distintos y el sistema no emite un segundo cargo.
