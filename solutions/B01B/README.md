# Salto

Desde la raíz del repositorio, ejecutar:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory solutions/B01B
```

Abrir [la aplicación local](http://127.0.0.1:8000) en un navegador con WebGL. Pulsar **Saltar** o la barra espaciadora. Cada salto dura 1,83 segundos. Al recuperar el equilibrio se puede repetir. La aplicación carga sus archivos desde el servidor local y funciona sin conexión a Internet.

## Animación

El único recurso gráfico del personaje es el PNG adjunto. Al cargarlo, la aplicación lee su alfa y delimita las mangas, las perneras y el conjunto de torso, cabeza y mochila. Cada parte conserva sus coordenadas de textura originales. WebGL dibuja las cinco mallas y el esqueleto calcula su postura en cada actualización de pantalla.

Las piernas resuelven cadera, rodilla y tobillo por cinemática inversa. Los pies pivotan sobre la zona delantera de la suela en el impulso y el contacto. La pelvis describe una parábola durante el vuelo. La interpolación alrededor de las articulaciones mantiene continuas las mangas y las perneras. El rostro gira como una pieza rígida. Un desplazamiento pequeño en mechones, mochila y bajo del chaleco acompaña el cambio de dirección.

## Comprobación

Con Node.js 22.7 o posterior, desde la raíz:

```sh
node solutions/B01B/verify.mjs
```

La prueba verifica el SHA-256 del PNG, las posiciones de contacto, la flexión de ambas piernas, la altura de vuelo, la apertura de brazos, la distancia entre dos puntos del rostro y la recuperación de las coordenadas iniciales. También se revisaron las siluetas de reposo, anticipación, vuelo y amortiguación mediante rasterización local de la geometría.

El controlador pasó una prueba local con reloj y eventos simulados que activó dos saltos consecutivos, uno con clic y otro con Espacio, y comprobó el bloqueo de pulsaciones durante el movimiento.

Para comprobar la interacción en el navegador, activar el botón, esperar al aterrizaje y repetir con Espacio. Las pulsaciones adicionales durante un salto se ignoran.

## Limitaciones

La vista es frontal en tres cuartos. Al abrir el brazo se descubre una franja de mochila y de manga oculta en la fotografía. Esa franja se completa con colores y textura de zonas vecinas del mismo PNG y puede verse más suave. La iluminación del personaje permanece pintada en la textura. El dibujo requiere WebGL. La ejecución automatizada de Chrome quedó bloqueada por los permisos del entorno.
