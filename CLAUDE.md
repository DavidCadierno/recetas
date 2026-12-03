# Recetario familiar

Proyecto de aprendizaje. Soy estudiante de desarrollo web: quiero entender el 100% del proyecto.

**Antes de empezar, lee ESTADO.md: dice qué está hecho y qué falta.** Actualízalo al terminar cada paso.

## Forma de trabajar
- HTML, CSS y JavaScript sin frameworks ni librerías. Módulos ES (import/export).
- Pasos pequeños. Antes de escribir código, explica el plan y espera mi aprobación.
- Tras cada cambio, explica qué archivos tocaste, por qué y cómo se conectan, como a un principiante.
- Comenta el código en español.
- Haz un commit de git al terminar cada paso, con mensaje en español.

## Estructura
- index.html: única página con dos pestañas, "Recetas" y "Despensa".
- css/estilos.css: todo el diseño. De momento un estilo básico y neutro (el diseño final se decide más adelante).
- js/app.js: el director. Es el único script que carga index.html. Pide los datos a datos.js una sola vez, se los reparte a lista.js y despensa.js, y gestiona el cambio de pestañas (esconder una, mostrar otra, sin recargar).
- js/datos.js: carga categorias.json, recetas.json e ingredientes.json y los entrega a quien los pida.
- js/lista.js: pestaña Recetas: lista por secciones, buscador y filtros.
- js/despensa.js: pestaña Despensa con modos Nevera y Compra (hecho).
- js/cocina.js: modo cocina (Wake Lock para que la pantalla no se apague) y tachar pasos al tocarlos (hecho). Solo escucha clics en lo que pinta lista.js.
- js/compra.js: la libreta única de la compra (hecho). lista.js y despensa.js le piden añadir cosas; solo compra.js escribe en la lista, comprueba duplicados, lanza el aviso y la guarda en localStorage.
- data/categorias.json, data/recetas.json, data/ingredientes.json: los datos.
- img/: fotos de los platos.

## Datos
- Las recetas no escriben los ingredientes a mano: cada ingrediente apunta por id a su ficha en ingredientes.json, con su cantidad y unidad. Igual que las recetas apuntan a su categoría.
- Campos que falten en una receta se tratan como vacíos.
- Si una receta tiene "fuente", se muestra un enlace al vídeo original.

## Pestaña Recetas (fase 1)
- Cada plato es un desplegable (<details>) con el mismo atributo name, para que solo haya uno abierto a la vez. Se cierra también al hacer clic fuera.
- Si estado es "pendiente", se muestra "Receta por escribir".
- Buscador sin distinguir mayúsculas ni tildes.
- Filtros: un botón por sección más "Todas".

## Fase 2, de una en una (hechos: todos)
1. Modo cocina: Wake Lock API para que la pantalla no se apague.
2. Tachar pasos al tocarlos.
3. Calculadora de raciones que recalcula las cantidades.
4. Despensa: cuadrícula de fichas de ingredientes agrupadas por secciones del súper (verduras, carnes, pescados, lácteos...) y en orden alfabético dentro de cada una. Al tocar una, muestra las recetas que la usan.
5. Interruptor de dos modos arriba de la Despensa (misma cuadrícula, cambia lo que pasa al tocar). Modo Nevera (icono de nevera): tocar los ingredientes que tengo los marca con un check verde y debajo aparecen las recetas ordenadas por coincidencias.
6. Modo Compra (icono de carrito): tocar los ingredientes que faltan los marca con un carrito y forman la lista de la compra, con este funcionamiento:
   - Al marcar un ingrediente aparece un selector de cantidad (botones - y +) en su unidadCompra (ud, kg, docena, paquete...).
   - Debajo de la cuadrícula se forma la lista de la compra, agrupada por secciones, con la cantidad de cada cosa.
   - También se puede añadir desde cada receta: cada ingrediente de la receta tiene su propio check. Al marcarlo, solo ese ingrediente va a la lista con la cantidad que pide la receta (nunca se añaden todos de golpe).
   - Cada elemento de la lista guarda su origen (qué recetas o la despensa). Debajo de cada producto se muestra en pequeño "para: tortilla de patatas, ...".
   - Si se añade algo que ya está en la lista, no se suma solo: sale un aviso "Ya tienes 1 kg de patatas en la lista. Lo añadiste desde: Tortilla de patatas" con dos botones, "Sumar (total 2 kg)" y "Dejarlo así".
   - En el súper, tocar un producto lo tacha. Botón "Vaciar lista" al terminar. Se guarda en localStorage, así que cada persona tiene su propia lista en su dispositivo.

## Publicación
Repositorio público en GitHub + GitHub Pages. Nunca subir contraseñas ni datos personales.
