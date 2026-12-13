# Portátil de grafito · B01A-R

Demo local con un componente web reutilizable. Arranca cerrado a 0°. Un clic sobre el portátil abre la tapa hasta 110°. Un segundo clic invierte la marcha conservando la posición y la velocidad angular. También se puede usar el botón, el deslizador o la tecla Intro con el visor enfocado.

## Arranque local

Desde la raíz del repositorio:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory solutions/B01AR
```

Abre [la demo local](http://127.0.0.1:8000/). Solo necesita un navegador con WebGL y módulos ES. Los archivos, incluido el PNG, se sirven desde el mismo directorio. La demo funciona sin instalación de paquetes ni acceso a Internet.

## Reutilización

Conserva juntos los tres módulos JavaScript y `laptop.png`. En cualquier página servida por HTTP:

```html
<script type="module" src="./laptop-viewer.js"></script>
<laptop-viewer></laptop-viewer>
```

El elemento expone `angle` y `target` en grados, `toggle()`, `moveTo(grados)` para animar y `seek(grados)` para inspeccionar una pose inmediatamente. El rango es [0, 110]. Si el sistema prefiere movimiento reducido, los controles saltan a la pose de destino.

## Validación básica

1. Comprueba el cierre a 0° y pulsa el portátil. Vuelve a pulsar durante la apertura. La tapa debe frenar y regresar sobre el mismo eje.
2. Pulsa **Pose de referencia**. Compara con `laptop.png` la silueta, las dos bisagras, los conectores del lateral derecho y el logotipo. La pose reconstruida es de aproximadamente 20,8°.
3. Pulsa **Abrir tapa**. El visor debe detenerse exactamente a 110°, con el logotipo en la cara exterior y la base en su posición inicial.
4. Usa el deslizador para recorrer las poses y pulsa **Cerrar tapa** desde el extremo abierto. Comprueba también Intro y Espacio sobre el visor.

Desde este directorio, `npm test` ejecuta la prueba opcional con Node.js, Playwright y Google Chrome instalados localmente. La prueba arranca su propio servidor en loopback, comprueba el SHA-256 del PNG, la inicialización de WebGL, la presencia de cian y violeta en los píxeles renderizados de las poses inspeccionadas, los extremos exactos, la continuidad de posición al invertir, el control por teclado y el encuadre de la página en móvil. Acepta `PLAYWRIGHT_PATH` para indicar una instalación existente y `npm test -- /ruta/a/directorio` para guardar capturas en un directorio existente. Las capturas son exclusivamente de validación.

## Reconstrucción y limitaciones

La base y la tapa son mallas con esquinas redondeadas, biseles, junta y cilindros de bisagra. El teclado se aloja en un rebaje bajo la tapa. El render usa perspectiva y un búfer de profundidad. En cada cuadro solo gira la tapa alrededor del eje transversal fijo. La dinámica utiliza la solución analítica de un muelle con amortiguación crítica.

La cámara y las proporciones se estimaron ajustando las esquinas visibles de la carcasa en la única vista disponible. El botón de referencia recupera ese ajuste. Para texturizar el exterior, cada punto de la malla se proyecta en el PNG desde la pose calibrada. Esto conserva los píxeles originales del logotipo y su emplazamiento. El acabado se prolonga desde el interior de la foto en el perímetro para evitar arrastrar píxeles blancos del fondo.

La imagen no aporta medidas físicas ni una vista completa del interior. El teclado, el panel interior, la profundidad de la base y el perfil de las bisagras son aproximaciones. Los puertos se representan con perfiles y sombreado sobre el lateral. El metal conserva parte de la iluminación fotografiada y las sombras de contacto y de la tapa son aproximaciones analíticas.
