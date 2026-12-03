# Estado del proyecto: Recetario familiar

Última actualización: 03/12/2026. Resumen para retomar el proyecto en cualquier chat nuevo.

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
│   ├── categorias.json   11 secciones (id, nombre, emoji, orden)
│   ├── recetas.json      61 platos: 32 "revisar" (escritos, falta tu visto bueno) y 29 "pendiente"
│   └── ingredientes.json 123 ingredientes (id, nombre, seccion, unidadCompra)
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
- **Recetas:** lista por secciones con emoji y subgrupos (Pizzas, Wok). Los puerros ya no son subgrupo: son 3 recetas normales de Verduras. Cada plato es un `<details name="receta">`:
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

- **Recetas del documento «Recetario – recetas acumuladas» (03/12/2026):** pasadas a `recetas.json` 34 recetas con ingredientes y pasos.
  - **Nuevo estado `"revisar"`:** receta escrita pero pendiente de mi visto bueno. Sale con la etiqueta coral suave «Por revisar».
    Al darle el visto bueno, `estado` pasa a `"completa"` y se borra `falta`.
  - **Nuevo campo `falta`:** qué le queda a la receta (por ejemplo "Cantidades."). Se ve dentro de la receta como «Falta: …».
  - La tortilla de prueba se cambió por la real del documento (sin cantidades todavía, así que ya no sale la calculadora en ella).
    La calculadora sale en las que tienen raciones: pasta con emperador, risotto, carrilleras, dan dan noodles y boloñesa tradicional.
  - Recetas nuevas: Lasaña de verduras, Lasaña Mumbai (pendiente), Crema de shiitake y portobello (Sopas y cuchara) y Berenjenas chinas (Verduras, pendiente).
  - **La Lasaña lleva dentro el ragú boloñesa** (sus pasos empiezan por «Ragú:») y, como opción, la pasta fresca de espinacas
    (pasos «Opcional, pasta fresca:»). No son recetas sueltas. En Pastas solo hay 3 lasañas: Lasaña, Lasaña de verduras y Lasaña Mumbai, sin subgrupo.
  - **Sección nueva «Bebidas» 🥤** (orden 11, después de Cócteles): Concentrado de chai, y Sprite con siropes y Sprite con lima (pendientes de escribir).
  - Renombradas: Boloñesa → Boloñesa rápida, Carbonara → Carbonara (a la italiana), Pesto con emperador y cítricos → Pasta con emperador y pesto de cítricos,
    Carrilleras → Carrilleras con ajo, vino y zumo de naranja, Pollo de cereales → Pollo de cereales (nuggets).
  - Quitadas «Sriracha» y «Chipotle» (el documento dice que son productos, no recetas). Siguen Sriracha mayo y Mayo chipotle.
  - 77 ingredientes nuevos en `ingredientes.json` y 3 secciones nuevas del súper: Congelados, Especias y Bebidas
    (añadidas también a `ORDEN_SECCIONES` en `js/despensa.js`).
  - Archivos tocados: `data/recetas.json`, `data/ingredientes.json`, `js/lista.js` (etiqueta «Por revisar» y «Falta»), `js/despensa.js` y `css/estilos.css` (`.etiqueta.revisar`).

- **Publicado (03/12/2026):** la web está en **https://davidcadierno.github.io/recetas/** (GitHub Pages, rama `main`, carpeta raíz).
  Repositorio público: `github.com/DavidCadierno/recetas` (antes se llamaba `web_recetas`). El remoto `origin` ya apunta a `recetas`.
  - En este proyecto git firma con el email privado `244822314+DavidCadierno@users.noreply.github.com` (solo aquí, no en la configuración global).
  - Los 3 commits se volvieron a firmar con ese email y se subieron con `git push --force-with-lease`.
  - En GitHub están activados «Keep my email addresses private» y «Block command line pushes that expose my email».
  - **Para actualizar la web:** hacer commit y `git push`. En uno o dos minutos GitHub Pages publica la versión nueva.
  - `js/datos.js` pide los JSON con `cache: 'no-cache'`: así, al recargar, el navegador siempre comprueba si hay recetas nuevas
    (GitHub Pages deja guardar los archivos 10 minutos y antes los cambios tardaban en verse).

## Pendiente
1. **Ojo con el email antiguo:** el commit viejo `d854960` (con el Hotmail) ya no está en la rama, pero GitHub aún lo enseña si alguien escribe su código exacto.
   Para borrarlo del todo hay que pedirlo a GitHub Support (formulario «Remove data from a repository», indicando ese commit) o borrar y volver a crear el repositorio.
2. **Dar el visto bueno a las recetas «Por revisar»** y completar lo que dice «Falta» en cada una. Se dictan con mis palabras y se pasan al formato JSON.
   Muchas se basan en Alfredo Vozmediano (avozmechef): guardar el enlace del vídeo en `fuente`. El documento no tenía ningún enlace: hay que decir cuáles son suyas.
3. **Revisar `ingredientes.json`:** ya son 123; quitar, juntar o añadir a mi gusto. Simplificaciones hechas: «vino de Shaoxing» = vino de arroz,
   «nata líquida/de cocinar» = una sola nata, y «queso para gratinar» = queso rallado. Los ingredientes sin cantidad se ven sin número, y el check de compra añade 1.
4. **Fase 2 terminada:** calculadora de raciones, modo cocina y tachar pasos ya están hechos.
5. **Probar en el móvil** la web publicada, sobre todo el modo cocina (ahora con https ya mantiene la pantalla encendida).
6. Más adelante: fotos en `img/`, convertir en PWA instalable.
7. **Retoques del diseño (opcional):** probar el nuevo estilo en el móvil con Live Server y ajustar a mi gusto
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
  "falta": "",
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
- `estado` puede ser `"pendiente"` (por escribir), `"revisar"` (escrita, falta mi visto bueno) o `"completa"`.
- `falta` (opcional) dice qué le queda a la receta; se borra al completarla.
- Al terminar una receta, `estado` pasa a `"completa"`.
