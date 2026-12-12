# Salto

Desde la raíz del repositorio, con Python 3 disponible, ejecuta

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory solutions/B01B
```

Abre [la aplicación local](http://127.0.0.1:8000/) y pulsa **Saltar**. El botón vuelve a habilitarse al terminar la recuperación. Para detener el servidor usa Ctrl+C. Conviene usar HTTP porque el navegador puede bloquear la lectura de píxeles desde una URL de archivo.

## Funcionamiento

La aplicación usa únicamente HTML, CSS, JavaScript y Canvas 2D. Lee el PNG original una vez y crea siete mallas con textura en memoria. Las máscaras y los puntos de articulación de `rig.js` se ajustan a esta imagen de 1536 × 1024. No hay fotogramas almacenados ni peticiones externas.

El ciclo dura 1,94 segundos. La cadera sigue una curva cúbica durante la carga y la recuperación, y una parábola durante el vuelo. Cada pierna tiene controles de cadera, rodilla, tobillo y puntera. Los brazos giran desde los hombros y los codos. El rostro sigue un movimiento rígido y el pelo, la mochila y el bajo del chaleco tienen un pequeño desfase. El reloj de `requestAnimationFrame` determina la pose.

## Comprobación manual

1. Observa que los pies mantienen el apoyo durante la flexión inicial.
2. Pulsa varias veces durante el salto. Debe completarse un único ciclo, sin reiniciarse en el aire.
3. Comprueba que las dos zapatillas se separan del suelo, que las rodillas se flexionan al caer y que la pose vuelve al reposo. Repite el salto.

## Límites

La única vista disponible no contiene el tejido que ocultan los brazos. Las máscaras prolongan muestras de la propia ropa y mochila en esas zonas. Puede apreciarse repetición de textura, sobre todo al levantar los brazos, y algo de compresión en los bolsillos y las rodillas en la flexión máxima. El giro en profundidad es aproximado. El dibujo por CPU puede perder fluidez en equipos lentos.

## Validación realizada

Se comprobó la sintaxis de ambos scripts con Node. Se ejecutaron dos ciclos con el PNG real, simulando en Node los eventos, el reloj y la interfaz de Canvas. Se verificaron el bloqueo de pulsaciones simultáneas, los puntos de apoyo en la flexión, los bordes del lienzo y la igualdad píxel a píxel al volver al reposo. También se revisaron visualmente varias poses generadas por el motor. La prueba no cubrió la presentación CSS ni la reproducción en un navegador real porque se denegó el permiso para abrir Chrome.
