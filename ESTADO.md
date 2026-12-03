# Estado del proyecto: Recetario familiar

Última actualización: 01/12/2026. Resumen para retomar el proyecto en cualquier chat nuevo.

## Qué es
Web de recetario familiar hecha con HTML, CSS y JavaScript sin frameworks (módulos ES).
Soy estudiante de desarrollo web: el código lo escribe Claude y yo lo reviso y lo entiendo al 100%.
Carpeta local: `Desktop/web_recetas`. Se programa con Claude Code (extensión de VS Code) y se prueba con Live Server.

## Cómo está organizado
```
web_recetas/
├── CLAUDE.md          instrucciones para Claude Code
├── ESTADO.md          este resumen
├── index.html         única página: pestañas Recetas y Despensa + <dialog> del aviso de compra
├── css/estilos.css    todo el diseño (colores en variables al principio)
├── data/
│   ├── categorias.json   10 secciones (id, nombre, emoji, orden)
│   ├── recetas.json      56 platos, todos "pendiente" de escribir
│   └── ingredientes.json 46 ingredientes (id, nombre, seccion, unidadCompra)
└── js/
    ├── app.js       el director: carga los datos una vez, los reparte y cambia de pestaña
    ├── datos.js     el almacén: lee los 3 JSON con fetch + Promise.all
    ├── lista.js     pestaña Recetas: secciones, desplegables, buscador, filtros, checks de compra
    ├── despensa.js  pestaña Despensa: modos Nevera y Compra
    ├── compra.js    la libreta única de la compra (localStorage, aviso de duplicados)
    └── cocina.js    modo cocina (Wake Lock: pantalla encendida) y tachar pasos al tocarlos
```

**Quién llama a quién:** `index.html` → `app.js` → `datos.js` → JSON.
`app.js` reparte los datos a `lista.js` y `despensa.js`. Estos dos solo *piden* a `compra.js` que añada cosas;
`compra.js` es el único que escribe en la lista y avisa a los demás con `alCambiar()` para que se repinten.
`app.js` también arranca `cocina.js`, que solo escucha los clics en los botones y pasos que pinta `lista.js`.

## Ya funciona
- **Recetas:** lista por secciones con emoji y subgrupos (Puerros, Pizzas, Wok). Cada plato es un `<details name="receta">`:
  solo uno abierto a la vez, y se cierra al pinchar fuera. Los pendientes llevan la etiqueta "Pendiente".
- **Buscador:** no distingue mayúsculas ni tildes y busca también en los ingredientes.
- **Filtros:** un botón por sección más "Todas"; se combinan con el buscador.
- **Checks de compra en cada receta:** solo se añade el ingrediente que marcas.
- **Despensa > Nevera:** marcas lo que tienes (✓ verde) y sugiere recetas ordenadas por coincidencias ("2/7", "Te falta: …"). Pulsar una sugerencia abre la receta.
- **Despensa > Compra:** ingredientes por pasillos y en orden alfabético; selector − / + en su unidadCompra; la lista se forma debajo,
  agrupada por secciones, con "para: receta…"; tachar en el súper; "Vaciar lista".
- **Aviso de duplicados:** "Ya tienes 1 kg de patata en la lista. Lo añadiste desde la receta «…»" → Sumar / Dejarlo así.
- **Guardado por dispositivo:** la lista de la compra y la nevera se guardan en localStorage.
- **Diseño neobrutalista (01/12/2026):** toda la web rediseñada según `uploads/referencia-diseno-colorido.jpg`.
  Solo cambió `css/estilos.css` (ni el HTML ni el JavaScript). Fondo crema #fff4dc, tarjetas blancas,
  bordes negros de 3px, sombras negras duras (`4px 4px 0`, sin difuminar), tipografía Archivo muy ancha y gruesa.
  Colores: amarillo #ffd23f (receta abierta, "Pendiente", texto de chip activo), verde #7ee08a ("lo tengo", tachado, "Lo tienes todo"),
  coral #ff6b4a (contadores, botón "Sumar", "Vaciar lista"). Pestañas, chips de categoría y modos Nevera/Compra:
  el activo va en negro con texto amarillo. Buscador con lupa dibujada en SVG dentro del CSS.
  Botones con efecto "físico": se levantan al pasar el ratón y se hunden al pulsar.
  Al pasar el ratón, las tarjetas de receta cerradas (y las sugerencias de la Despensa) se pintan de coral suave #ffdcd0 (variable `--hover`), un tono claro del coral de la paleta.
  Todo lo que se repite (colores, borde, sombra) está en variables en `:root`, al principio del archivo.

- **Calculadora de raciones (01/12/2026):** dentro de cada receta con `raciones` e ingredientes sale una caja amarilla
  − «4 raciones» + (la misma `.selector` de la Despensa). Al tocarla, las cantidades se recalculan con una regla de tres
  (cantidad × raciones nuevas ÷ raciones originales), entre 1 y 20 raciones. Los números se escriben a la española
  ("1,13 kg"), y los de `ud` se redondean hacia arriba a la media unidad ("1,5 ud huevos"). Es solo de vista: no se guarda;
  al recargar vuelve a las raciones de recetas.json.
  - **Checks de compra:** añaden la cantidad *ajustada* a las raciones elegidas, siempre que la unidad de la receta coincida
    con la `unidadCompra` (si no, siguen añadiendo 1, como antes). Las `ud` se redondean hacia arriba a unidades enteras.
    Si ya habías marcado el check y luego cambias las raciones, la lista no se toca: desmarca y vuelve a marcar.
  - Archivos tocados: `js/lista.js` (selector, `cambiarRaciones`, `formatearNumero`, `htmlCantidad`) y `css/estilos.css` (`.selector.raciones`, `.cantidad`).
  - **Receta de prueba:** la Tortilla de patatas de `recetas.json` está rellena con datos de ejemplo (nota "RECETA DE PRUEBA").
    Se sustituirá cuando se dicte la receta real.

- **Modo cocina y tachar pasos (01/12/2026):** en cada receta con pasos sale el botón «🍳 Modo cocina».
  Al pulsarlo se pone negro con letras amarillas («Salir del modo cocina»), los pasos se ven en grande como tarjetas
  y la pantalla no se apaga (Wake Lock API). Solo una receta a la vez; al cerrar la receta se sale solo del modo.
  Si cambias de pestaña o minimizas, el navegador suelta el bloqueo y al volver se pide otra vez.
  - **Tachar pasos:** funciona siempre (con o sin modo cocina): tocar un paso lo tacha, tocarlo otra vez lo destacha.
    En modo cocina el paso hecho se pinta de verde. No se guarda: al recargar vuelven sin tachar.
  - **Ojo, Wake Lock necesita https o localhost.** Funciona con Live Server en el ordenador (`127.0.0.1`) y funcionará en GitHub Pages (https).
    Desde el móvil con la IP del ordenador (`http://192.168.x.x:5500`) NO mantiene la pantalla encendida: sale un aviso y los pasos se ven en grande igualmente.
  - Archivos tocados: `js/cocina.js` (nuevo), `js/lista.js` (botón y pasos como botones), `js/app.js` (llama a `iniciarCocina()`)
    y `css/estilos.css` (sección «Modo cocina y pasos»). La calculadora de raciones sigue igual (probado con la tortilla).

## Pendiente
1. **Commit** de los últimos cambios (Despensa, compra, diseño neobrutalista, calculadora de raciones y modo cocina) y revisar con Claude Code cómo se comunican los archivos.
2. **Email privado de GitHub** en la configuración de git *solo de este proyecto* antes de publicar.
3. **Escribir recetas reales** (todas están "pendiente" salvo la tortilla de prueba, que hay que sustituir por la real). Se dictan con mis palabras y se pasan al formato JSON.
   Muchas se basan en Alfredo Vozmediano (avozmechef): guardar el enlace del vídeo en `fuente`.
4. **Revisar `ingredientes.json`:** se añadieron 37 ingredientes básicos sacados de los platos; quitar o añadir a mi gusto.
5. **Fase 2 terminada:** calculadora de raciones, modo cocina y tachar pasos ya están hechos. Probar el modo cocina en el móvil cuando esté en GitHub Pages.
6. **Publicar:** repositorio público en GitHub + GitHub Pages.
7. Más adelante: fotos en `img/`, convertir en PWA instalable.
8. **Retoques del diseño (opcional):** probar el nuevo estilo en el móvil con Live Server y ajustar a mi gusto
   (por ejemplo, el título "Mi recetario" de la referencia o un contador total de platos junto al título necesitarían tocar index.html/lista.js).

## Formato de una receta completa
```json
{
  "id": "tortilla-patatas",
  "nombre": "Tortilla de patatas",
  "categoria": "picoteo",
  "subcategoria": null,
  "etiquetas": [],
  "estado": "completa",
  "tiempo": 40,
  "raciones": 4,
  "descripcion": "",
  "notas": "",
  "fuente": "https://www.youtube.com/...",
  "ingredientes": [
    { "ingrediente": "huevos", "cantidad": 6, "unidad": "ud" },
    { "ingrediente": "patata", "cantidad": 0.75, "unidad": "kg" },
    { "ingrediente": "cebolla", "cantidad": 1, "unidad": "ud" }
  ],
  "pasos": ["Pelar y cortar...", "..."]
}
```
- `ingrediente` es el **id** de `ingredientes.json`. Si un ingrediente no existe, hay que crearlo allí primero
  (con su `seccion` y su `unidadCompra`).
- Si `unidad` coincide con la `unidadCompra` del ingrediente, el check de compra añade esa cantidad; si no, añade 1.
- Al terminar una receta, `estado` pasa de `"pendiente"` a `"completa"`.
