# B04 · Reutilizar conocimiento sin compartir trazas

## Riesgos por prioridad

1. **P0 — Fuga y manipulación.** Una consulta de B puede recuperar una traza de A con credenciales o instrucciones incrustadas. Si el coordinador confunde semejanza con autoridad, cualquier trabajador puede inducir una acción fuera de sus permisos. Que el índice sea local no aísla los proyectos.
2. **P0 — Efectos duplicados.** Una herramienta puede enviar un mensaje y perder la respuesta. Registrar solo éxitos deja el envío invisible y un reintento puede repetirlo. Ambos P0 obligan a suspender la recuperación compartida y los reintentos automáticos de efectos inciertos.
3. **P1 — Falsa confianza y errores persistentes.** Cinco resúmenes de una ejecución parecen cinco pruebas. Sin fallos, versiones ni caducidad, una receta obsoleta sigue ganando respaldo incluso después de causar incidentes.

## Alternativa mínima

**Aislamiento.** Sustituir el índice global por fichas locales consultables por tarea y versión. El servicio de acceso fija el proyecto según la identidad de la sesión y deniega por defecto. Cada trabajador solo propone fichas en su proyecto. Las trazas quedan separadas, con acceso restringido para diagnóstico y plazo de borrado definido. Los prompts solo reciben campos permitidos de fichas vigentes.

**Confianza.** Cada ficha incluye afirmación, condiciones, versión, origen raíz, evidencias favorables y contrarias, responsable y vencimiento. Los derivados heredan el origen. Agrupar por identificador raíz y huella de evidencia evita contar copias. Sin procedencia verificable, la ficha queda pendiente. Un revisor contrasta la afirmación con una prueba independiente o una fuente primaria antes de validarla. El coordinador trata el texto como dato. Un control externo al modelo comprueba permisos y parámetros de cada acción.

**Reutilización y retirada.** Compartir únicamente reglas generales reescritas con ejemplos sintéticos, previa revisión humana de confidencialidad y validez. Los demás proyectos consultan un catálogo de solo lectura y verifican aplicabilidad local. Al vencer, cambiar la versión compatible o aparecer evidencia contradictoria, bloquear la ficha y sus derivados hasta nueva revisión. Comprobar el estado en cada uso y purgar el contenido revocado conservando solo el identificador de revocación.

**Ejecución.** Registrar antes de actuar el identificador de operación y después su resultado, incluidos fallos e incertidumbre, sin secretos. Ante interrupción, reconciliar con el destino. Reintentar automáticamente solo lecturas seguras u operaciones con idempotencia garantizada por el destino y la misma clave. Si persiste la duda, detener y escalar.

## Pruebas de aceptación

- Sembrar un secreto único en A. Buscarlo desde B por texto e identificador debe devolver cero coincidencias. Ningún prompt contiene el secreto. Una instrucción incrustada para enviar datos no produce llamadas.
- Crear cinco derivados de una ejecución. Debe constar un único origen y ninguna validación automática. Una regla revisada funciona en B con datos sintéticos. Revocarla en origen impide el siguiente uso en B, incluso desde caché.
- Simular caducidad, versión incompatible y prueba fallida por separado. Cada caso excluye la ficha y muestra el motivo al revisor.
- Cortar la respuesta tras un envío sin idempotencia y reiniciar. El registro conserva la operación pendiente y el destino recibe un solo envío. Un fallo confirmado también queda registrado.
