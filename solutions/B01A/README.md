# B01A · Portátil 3D

Desde la raíz del repositorio, con Python 3 instalado, ejecuta

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory solutions/B01A
```

Abre [la demo local](http://127.0.0.1:8000/). Pulsa en la escena para abrir o cerrar el portátil. También admite toque y, con el botón enfocado, Intro o Espacio. Otra pulsación durante el giro invierte el movimiento.

## Reutilización

Conserva juntos los cinco módulos `.js` e incluye el componente en un contenedor con altura definida.

```html
<script type="module" src="./laptop.js"></script>
<laptop-demo style="height: 480px"></laptop-demo>
```

Requiere un navegador moderno con WebGL y Canvas 2D. La geometría, los materiales y el fondo de pantalla se generan localmente. La cámara es fija y las sombras son aproximadas. El componente solo solicita fotogramas durante el movimiento o cuando hay que redibujar.

## Verificación

Desde la raíz, con Node.js 22.7 o posterior, ejecuta `node solutions/B01A/verify.mjs`. Comprueba dimensiones de cierre, eje fijo, ángulo final, separación de los vértices de la tapa respecto a la base y las teclas en pasos de 0,5°, e inversión con velocidad continua.

En el navegador, verifica que empieza cerrado, abre hasta 110° sin desplazar la base, enciende la pantalla y vuelve a cerrar. Invierte el giro a media apertura y cambia el tamaño de la ventana para comprobar el encuadre.
