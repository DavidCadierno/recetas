// lista.js: monta la pestaña Recetas.
// Recibe los datos del director (app.js) y pinta tres cosas:
// los botones de filtro, la lista de platos agrupada por secciones y el buscador.

import { agregar, quitarOrigen, vieneDe, alCambiar } from './compra.js';

// Quita las tildes y pasa a minúsculas, para que "Salmón" y "salmon" coincidan al buscar.
function normalizar(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Límites de la calculadora de raciones
const RACIONES_MIN = 1;
const RACIONES_MAX = 20;

// "1 ración", "4 raciones"
function textoRaciones(numero) {
  return `${numero} ${numero === 1 ? 'ración' : 'raciones'}`;
}

// Escribe un número "a la española" y sin decimales infinitos: 1.125 → "1,13", 3 → "3".
// Las unidades sueltas (huevos, cebollas...) se redondean hacia arriba a la media unidad:
// 4,2 huevos → "4,5". Así nunca te quedas corto.
function formatearNumero(numero, unidad) {
  if (unidad === 'ud') numero = Math.ceil(numero * 2) / 2;
  return numero.toLocaleString('es-ES', { maximumFractionDigits: 2 });
}

// La cantidad de un ingrediente dentro de un <span class="cantidad">, para poder cambiarla luego.
// data-base guarda la cantidad original de la receta. Si no hay cantidad ("sal al gusto"), no pinta nada.
function htmlCantidad(linea) {
  if (!linea.cantidad) return '';
  return `<span class="cantidad" data-base="${linea.cantidad}" data-unidad="${linea.unidad || ''}">` +
    `${formatearNumero(linea.cantidad, linea.unidad)}</span> `;
}

// Única función que exportamos: app.js la llama una vez con todos los datos.
export function iniciarLista({ categorias, recetas, ingredientes }) {
  // Los huecos vacíos que dejamos preparados en index.html
  const contenedorFiltros = document.querySelector('#filtros');
  const contenedorLista = document.querySelector('#lista-recetas');
  const buscador = document.querySelector('#buscador');

  // Un "Map" es como una agenda: dado el id de un ingrediente, nos da su ficha al momento.
  const fichaIngrediente = new Map(ingredientes.map((ing) => [ing.id, ing]));

  // Las categorías ordenadas por su campo "orden"
  const secciones = [...categorias].sort((a, b) => a.orden - b.orden);

  // Qué filtro está pulsado ahora mismo ("todas" o el id de una categoría)
  let categoriaActiva = 'todas';

  pintarFiltros();
  pintarLista();

  // Cada vez que se escribe en el buscador, volvemos a decidir qué se ve y qué no
  buscador.addEventListener('input', aplicarFiltros);

  // Calculadora de raciones: botones − y + de cada receta
  contenedorLista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-raciones]');
    if (!boton) return;
    // data-raciones vale "-1" en el botón − y "1" en el botón +
    cambiarRaciones(boton.closest('.receta'), Number(boton.dataset.raciones));
  });

  // Checks de los ingredientes: añadir o quitar de la lista de la compra
  contenedorLista.addEventListener('click', (evento) => {
    const check = evento.target.closest('.check-compra');
    if (!check) return;
    const { ingrediente, origen, cantidad } = check.dataset;
    if (vieneDe(ingrediente, origen)) {
      quitarOrigen(ingrediente, origen);
    } else {
      agregar(ingrediente, Number(cantidad), origen); // compra.js decide si avisa
    }
  });

  // Cuando la lista de la compra cambie (desde aquí o desde la Despensa), actualizamos los checks
  alCambiar(actualizarChecks);
  actualizarChecks();

  // Cerrar la receta abierta al hacer clic fuera de ella
  // (salvo si el clic es en el aviso de la compra o en la Despensa)
  document.addEventListener('click', (evento) => {
    if (evento.target.closest('dialog, #pestana-despensa')) return;
    const abierta = contenedorLista.querySelector('details[open]');
    if (abierta && !abierta.contains(evento.target)) {
      abierta.open = false;
    }
  });

  // ---------- Abrir una receta desde fuera (la Despensa la usa) ----------

  function abrirReceta(id) {
    // Quitamos búsqueda y filtro para que la receta seguro que se vea
    buscador.value = '';
    categoriaActiva = 'todas';
    aplicarFiltros();

    const plato = contenedorLista.querySelector(`.receta[data-id="${id}"]`);
    if (!plato) return;
    plato.open = true;
    plato.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- Calculadora de raciones ----------

  // Suma o resta raciones a una receta y recalcula sus cantidades.
  // La idea es una regla de tres: si para 4 raciones hacen 0,75 kg de patata,
  // para 6 raciones hacen 0,75 × 6 / 4 = 1,125 kg.
  function cambiarRaciones(plato, diferencia) {
    const caja = plato.querySelector('.raciones');
    const base = Number(caja.dataset.base);                     // las raciones que escribiste en recetas.json
    const actual = Number(caja.dataset.actual) + diferencia;    // las que quieres ahora
    if (actual < RACIONES_MIN || actual > RACIONES_MAX) return; // no dejamos bajar de 1 ni pasar de 20
    caja.dataset.actual = actual;

    const factor = actual / base; // 6 / 4 = 1,5 → todo se multiplica por 1,5
    caja.querySelector('.raciones-texto').textContent = textoRaciones(actual);

    plato.querySelectorAll('.ingredientes li').forEach((fila) => {
      const cantidad = fila.querySelector('.cantidad');
      const check = fila.querySelector('.check-compra');
      if (cantidad) {
        cantidad.textContent = formatearNumero(Number(cantidad.dataset.base) * factor, cantidad.dataset.unidad);
      }
      // El check de compra solo se ajusta si la receta y la tienda usan la misma unidad (ver htmlReceta)
      if (check.dataset.ajustable === 'si') {
        let paraComprar = Number(check.dataset.base) * factor;
        // En la tienda no venden medio limón: las unidades sueltas se redondean hacia arriba (1,5 → 2)
        if (cantidad && cantidad.dataset.unidad === 'ud') paraComprar = Math.ceil(paraComprar);
        // Redondeo a 2 decimales para que la lista no muestre cosas como 0,30000000000000004
        check.dataset.cantidad = Math.round(paraComprar * 100) / 100;
      }
    });
  }

  function actualizarChecks() {
    contenedorLista.querySelectorAll('.check-compra').forEach((check) => {
      const marcado = vieneDe(check.dataset.ingrediente, check.dataset.origen);
      check.classList.toggle('marcado', marcado);
      check.setAttribute('aria-pressed', marcado);
    });
  }

  // ---------- Filtros ----------

  function pintarFiltros() {
    // Un botón "Todas" más uno por cada sección, con su emoji
    const botones = [{ id: 'todas', nombre: 'Todas', emoji: '' }, ...secciones];

    contenedorFiltros.innerHTML = botones
      .map((b) => `<button type="button" class="filtro" data-categoria="${b.id}">${b.emoji} ${b.nombre}</button>`)
      .join('');

    contenedorFiltros.addEventListener('click', (evento) => {
      const boton = evento.target.closest('.filtro');
      if (!boton) return;
      categoriaActiva = boton.dataset.categoria;
      aplicarFiltros();
    });

    marcarFiltroActivo();
  }

  function marcarFiltroActivo() {
    contenedorFiltros.querySelectorAll('.filtro').forEach((boton) => {
      const activo = boton.dataset.categoria === categoriaActiva;
      boton.classList.toggle('activo', activo);
      boton.setAttribute('aria-pressed', activo);
    });
  }

  // ---------- Lista ----------

  function pintarLista() {
    contenedorLista.innerHTML =
      secciones.map(htmlSeccion).join('') +
      '<p id="sin-resultados" class="aviso" hidden>No hay recetas que coincidan.</p>';
  }

  // Una sección: su título y sus platos. Primero los sueltos y luego los subgrupos (Puerros, Pizzas...).
  function htmlSeccion(categoria) {
    const platos = recetas.filter((r) => r.categoria === categoria.id);
    if (platos.length === 0) return '';

    const sueltos = platos.filter((r) => !r.subcategoria);
    const nombresSubgrupos = [...new Set(platos.filter((r) => r.subcategoria).map((r) => r.subcategoria))];

    const htmlSubgrupos = nombresSubgrupos
      .map((nombre) => `
        <div class="subgrupo">
          <h3>${nombre}</h3>
          ${platos.filter((r) => r.subcategoria === nombre).map(htmlReceta).join('')}
        </div>`)
      .join('');

    return `
      <section class="seccion" data-categoria="${categoria.id}">
        <h2><span class="emoji">${categoria.emoji}</span> ${categoria.nombre}
          <span class="contador">${platos.length}</span></h2>
        ${sueltos.map(htmlReceta).join('')}
        ${htmlSubgrupos}
      </section>`;
  }

  // Un plato: un desplegable <details>. Todos comparten name="receta",
  // así el navegador cierra el anterior al abrir otro (solo uno abierto a la vez).
  function htmlReceta(receta) {
    const ingredientesReceta = (receta.ingredientes || []).map((linea) => {
      const ficha = fichaIngrediente.get(linea.ingrediente);
      // Cantidad para la compra: la de la receta si está en la misma unidad en que se compra; si no, 1
      const ajustable = Boolean(ficha && linea.cantidad && linea.unidad === ficha.unidadCompra);
      const cantidadCompra = ajustable ? linea.cantidad : 1;
      return { ...linea, nombre: ficha ? ficha.nombre : linea.ingrediente, cantidadCompra, ajustable };
    });

    // Texto en el que buscará el buscador: nombre del plato + nombres de sus ingredientes
    const textoBusqueda = normalizar([receta.nombre, ...ingredientesReceta.map((i) => i.nombre)].join(' '));
    const pendiente = receta.estado === 'pendiente';
    const revisar = receta.estado === 'revisar'; // escrita, pero falta tu visto bueno

    return `
      <details class="receta" name="receta" data-id="${receta.id}" data-categoria="${receta.categoria}" data-texto="${textoBusqueda}">
        <summary>
          <span class="nombre">${receta.nombre}</span>
          ${pendiente ? '<span class="etiqueta">Pendiente</span>' : ''}
          ${revisar ? '<span class="etiqueta revisar">Por revisar</span>' : ''}
        </summary>
        <div class="contenido">${htmlContenido(receta, ingredientesReceta, pendiente)}</div>
      </details>`;
  }

  // Lo que se ve al abrir el desplegable. Los campos que falten simplemente no se pintan.
  function htmlContenido(receta, ingredientesReceta, pendiente) {
    let html = '';

    if (receta.descripcion) html += `<p>${receta.descripcion}</p>`;

    if (receta.tiempo) html += `<p class="datos">${receta.tiempo} min</p>`;

    // Calculadora de raciones: solo tiene sentido si la receta dice para cuántos es y tiene ingredientes.
    // data-base guarda las raciones originales (no cambian nunca) y data-actual las que hay ahora.
    if (receta.raciones && ingredientesReceta.length) {
      html += `
        <div class="selector raciones" data-base="${receta.raciones}" data-actual="${receta.raciones}">
          <button type="button" data-raciones="-1" aria-label="Una ración menos">−</button>
          <span class="raciones-texto" aria-live="polite">${textoRaciones(receta.raciones)}</span>
          <button type="button" data-raciones="1" aria-label="Una ración más">+</button>
        </div>`;
    } else if (receta.raciones) {
      html += `<p class="datos">${textoRaciones(receta.raciones)}</p>`;
    }

    if (ingredientesReceta.length) {
      // Cada ingrediente lleva su propio check para mandarlo a la compra (solo el que marques)
      html += '<h4>Ingredientes</h4><p class="pista">Marca lo que te falte para la compra.</p><ul class="ingredientes">' +
        ingredientesReceta
          .map((i) => `
            <li>
              <button type="button" class="check-compra" data-ingrediente="${i.ingrediente}" data-origen="${receta.nombre}"
                data-cantidad="${i.cantidadCompra}" data-base="${i.cantidadCompra}" data-ajustable="${i.ajustable ? 'si' : 'no'}"
                aria-label="Añadir ${i.nombre} a la compra"></button>
              <span>${htmlCantidad(i)}${[i.unidad, i.nombre].filter(Boolean).join(' ')}</span>
            </li>`)
          .join('') +
        '</ul>';
    }

    if (receta.pasos && receta.pasos.length) {
      // Botón del modo cocina + hueco para su mensaje. Lo que hacen al tocarlos está en cocina.js.
      html += `
        <div class="cocina">
          <button type="button" class="boton-cocina" aria-pressed="false">🍳 Modo cocina</button>
          <p class="aviso-cocina" aria-live="polite"></p>
        </div>`;
      // Cada paso es un botón: al tocarlo se tacha (cocina.js)
      html += '<h4>Pasos</h4><p class="pista">Toca un paso para tacharlo cuando lo termines.</p><ol class="pasos">' +
        receta.pasos.map((p) => `<li><button type="button" class="paso" aria-pressed="false">${p}</button></li>`).join('') +
        '</ol>';
    }

    if (receta.notas) html += `<p class="nota">${receta.notas}</p>`;
    if (receta.fuente) html += `<p><a href="${receta.fuente}" target="_blank" rel="noopener">Ver vídeo original</a></p>`;
    if (pendiente) html += '<p class="aviso">Receta por escribir.</p>';
    // "falta" es una nota de lo que queda por completar (cantidades, tiempos...)
    if (receta.falta) html += `<p class="aviso"><strong>Falta:</strong> ${receta.falta}</p>`;

    return html;
  }

  // ---------- Buscador + filtros juntos ----------

  // Decide qué platos se ven según el texto escrito Y la sección pulsada.
  // No vuelve a pedir datos: solo esconde y muestra lo que ya está pintado.
  function aplicarFiltros() {
    const texto = normalizar(buscador.value.trim());
    marcarFiltroActivo();

    contenedorLista.querySelectorAll('.receta').forEach((plato) => {
      const coincideTexto = plato.dataset.texto.includes(texto);
      const coincideSeccion = categoriaActiva === 'todas' || plato.dataset.categoria === categoriaActiva;
      plato.hidden = !(coincideTexto && coincideSeccion);
    });

    // Escondemos los subgrupos y secciones que se han quedado sin platos visibles
    contenedorLista.querySelectorAll('.subgrupo, .seccion').forEach((grupo) => {
      grupo.hidden = !grupo.querySelector('.receta:not([hidden])');
    });

    const hayAlguno = contenedorLista.querySelector('.receta:not([hidden])');
    contenedorLista.querySelector('#sin-resultados').hidden = Boolean(hayAlguno);
  }

  // Lo que devolvemos al director (app.js) para que pueda abrir una receta desde la Despensa
  return { abrirReceta };
}
