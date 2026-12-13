# B01AR · Portátil de grafito

## Arranque local

Desde la raíz del repositorio, con Python 3 instalado, ejecuta

```sh
cd solutions/B01AR
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre [http://127.0.0.1:8000/](http://127.0.0.1:8000/). El servidor solo entrega archivos estáticos. Los módulos ES y la lectura de píxeles de Canvas requieren servir los archivos desde el mismo origen. No hace falta instalar paquetes.

Pulsa sobre el portátil o el botón inferior. También puedes enfocar un control con Tab y pulsar Intro o Espacio. Un segundo clic durante el giro frena e invierte el movimiento. La cifra de la demo se redondea a grados enteros.

## Componente

Copia juntos `laptop.mjs`, `model.mjs`, `motion.mjs` y `laptop.png`. El tamaño se adapta al contenedor.

```html
<script type="module" src="./laptop.mjs"></script>
<graphite-laptop></graphite-laptop>
```

El elemento expone `toggle()`, `angle` en grados y `expanded` como destino de la animación. El evento `pose` entrega `{angle, expanded, done}` en `event.detail`. El primer evento señala que la imagen se ha cargado.

## Validación

Desde esta carpeta, con Node.js 20 o posterior, ejecuta

```sh
node validate.mjs
```

La prueba comprueba la huella SHA-256 del PNG, los dos extremos, la continuidad al invertir la marcha, la rigidez de la tapa, el eje y el encuadre cada 0,25°. Usa una marca sintética en las coordenadas del logotipo para comprobar la proyección de la textura. También comprueba un puerto fijo y la igualdad de los píxeles al volver a cerrar.

Para revisar visualmente la demo, comprueba el ajuste cerrado a 0°, compara la vista próxima a 21° con la referencia, observa el margen superior al pasar por 90° y espera a que se detenga en 110°. Invierte el movimiento a mitad de camino. La base y los puertos deben permanecer inmóviles.

## Reconstrucción y límites

- La tapa gira sobre el eje transversal de las dos bisagras. La cámara trasera proyecta los vértices en perspectiva. Un rasterizador en JavaScript resuelve la profundidad y las coordenadas de textura por píxel. La base y su sombra de contacto se calculan al cambiar de tamaño.
- Una homografía lleva la superficie exterior a las coordenadas del PNG original. El logotipo forma parte de esa misma textura. El ángulo de referencia de unos 21°, las dimensiones, el teclado y los detalles ocultos son estimaciones a partir de una sola vista. La cara interior queda oculta desde esta cámara y se omite.
- La iluminación del grafito queda incorporada en la textura. La sombra de contacto es aproximada. La resolución de origen limita la nitidez al abrir. El renderizado usa CPU y limita el lienzo a 2200 píxeles de ancho. El encuadre reserva espacio para todo el giro, también con el equipo cerrado.
- Se inspeccionaron renders locales de 0°, 21°, 90° y 110° y se probó el componente con un DOM simulado. El entorno bloqueó el inicio de Chrome, por lo que queda pendiente la comprobación en un navegador real.
