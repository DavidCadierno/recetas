// despensa.js: monta la pestaña Despensa.
// Una misma cuadrícula de ingredientes con dos modos:
//   - Nevera: marcas lo que tienes y te sugiere recetas.
//   - Compra: marcas lo que te falta y se forma la lista de la compra (que guarda compra.js).

import { agregar, cambiarCantidad, alternarTachado, vaciar, obtenerLista, alCambiar, textoCantidad, textoOrigen } from './compra.js';

// Orden de las secciones, como los pasillos del súper. Las que no estén aquí van al final.
const ORDEN_SECCIONES = ['Verduras', 'Frutas', 'Carnes', 'Pescados', 'Huevos y lácteos', 'Congelados', 'Despensa', 'Especias', 'Bebidas'];

// Lo que tienes en la nevera también se recuerda en este dispositivo
const CLAVE_NEVERA = 'recetario-nevera';

// Iconos dibujados con SVG (así no dependemos de ninguna librería)
const ICONO_NEVERA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M9 5v2M9 13v3"/></svg>';
const ICONO_CARRITO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.5 11h11l2-8H6.5"/></svg>';

export function iniciarDespensa({ recetas, ingredientes }, { irAReceta }) {
  const pestana = document.querySelector('#pestana-despensa');
  const fichas = new Map(ingredientes.map((ing) => [ing.id, ing]));
  const grupos = agruparPorSeccion(ingredientes);

  let modo = 'nevera';
  let tengo = new Set(leerNevera());

  // El esqueleto de la pestaña. Las partes de dentro se repintan con pintar().
  pestana.innerHTML = `
    <div class="modos">
      <button type="button" data-modo="nevera">${ICONO_NEVERA}<span>Nevera</span></button>
      <button type="button" data-modo="compra">${ICONO_CARRITO}<span>Compra</span><span class="numero"></span></button>
    </div>
    <p class="ayuda"></p>
    <div class="despensa-fichas"></div>
    <div class="despensa-resultado"></div>`;

  // Un solo "escuchador" para toda la pestaña: miramos qué se ha pulsado por sus data-atributos
  pestana.addEventListener('click', alPulsar);

  // Si la lista de la compra cambia (por ejemplo, desde una receta), repintamos
  alCambiar(pintar);
  pintar();

  // ---------- Pintar ----------

  function pintar() {
    pestana.querySelectorAll('[data-modo]').forEach((boton) => {
      boton.classList.toggle('activo', boton.dataset.modo === modo);
    });

    const cuantos = Object.keys(obtenerLista()).length;
    pestana.querySelector('.numero').textContent = cuantos || '';

    pestana.querySelector('.ayuda').textContent = modo === 'nevera'
      ? 'Toca lo que tienes en casa y te digo qué puedes cocinar.'
      : 'Marca lo que te falta. Está ordenado por pasillos del súper.';

    pestana.querySelector('.despensa-fichas').innerHTML = modo === 'nevera' ? htmlNevera() : htmlCompra();
    pestana.querySelector('.despensa-resultado').innerHTML = modo === 'nevera' ? htmlSugerencias() : htmlLista();
  }

  // Modo Nevera: fichas que se marcan con un check verde
  function htmlNevera() {
    return grupos.map(([seccion, lista]) => `
      <div class="grupo">
        <h3>${seccion}</h3>
        <div class="fichas">
          ${lista.map((ing) => `
            <button type="button" class="ficha ${tengo.has(ing.id) ? 'tengo' : ''}" data-accion="tengo" data-id="${ing.id}" aria-pressed="${tengo.has(ing.id)}">
              ${tengo.has(ing.id) ? '<span class="check">✓</span>' : ''}${ing.nombre}
            </button>`).join('')}
        </div>
      </div>`).join('');
  }

  // Debajo de la nevera: recetas ordenadas por cuántos ingredientes tienes de ellas
  function htmlSugerencias() {
    const conIngredientes = recetas.filter((r) => r.ingredientes && r.ingredientes.length);

    const sugerencias = conIngredientes
      .map((receta) => {
        const ids = receta.ingredientes.map((linea) => linea.ingrediente);
        const tienes = ids.filter((id) => tengo.has(id));
        const faltan = ids.filter((id) => !tengo.has(id)).map((id) => fichas.get(id)?.nombre.toLowerCase() || id);
        return { receta, total: ids.length, tienes: tienes.length, faltan };
      })
      .filter((s) => s.tienes > 0)
      .sort((a, b) => b.tienes / b.total - a.tienes / a.total || b.tienes - a.tienes);

    let html = '<h2 class="titulo-bloque">Puedes cocinar</h2>';

    if (tengo.size === 0) {
      html += '<p class="aviso">Marca algún ingrediente para ver ideas.</p>';
    } else if (sugerencias.length === 0) {
      html += '<p class="aviso">Ninguna receta escrita usa esos ingredientes todavía.</p>';
    } else {
      html += sugerencias.map((s) => `
        <button type="button" class="sugerencia" data-accion="ver" data-receta="${s.receta.id}">
          <span class="sugerencia-nombre">${s.receta.nombre}</span>
          <span class="sugerencia-cuenta ${s.faltan.length ? '' : 'completa'}">${s.tienes}/${s.total}</span>
          <span class="sugerencia-falta">${s.faltan.length ? 'Te falta: ' + s.faltan.join(', ') : 'Lo tienes todo'}</span>
        </button>`).join('');
    }

    html += `<p class="nota">Solo cuentan las recetas que ya tienen sus ingredientes escritos (${conIngredientes.length} de ${recetas.length}).</p>`;
    return html;
  }

  // Modo Compra: filas con botón de añadir o con selector de cantidad
  function htmlCompra() {
    const lista = obtenerLista();
    return grupos.map(([seccion, ingredientesSeccion]) => `
      <div class="grupo">
        <h3>${seccion}</h3>
        ${ingredientesSeccion.map((ing) => {
          const item = lista[ing.id];
          const derecha = item
            ? `<div class="selector">
                 <button type="button" data-accion="menos" data-id="${ing.id}" aria-label="Quitar ${ing.nombre}">−</button>
                 <span>${textoCantidad(ing.id, item.cantidad)}</span>
                 <button type="button" data-accion="mas" data-id="${ing.id}" aria-label="Añadir más ${ing.nombre}">+</button>
               </div>`
            : `<button type="button" class="anadir" data-accion="anadir" data-id="${ing.id}" aria-label="Añadir ${ing.nombre} a la compra">${ICONO_CARRITO}</button>`;
          return `
            <div class="fila ${item ? 'en-lista' : ''}">
              <div class="fila-texto">
                <span>${ing.nombre}</span>
                ${item ? `<small>${textoOrigen(item)}</small>` : `<small>por ${ing.unidadCompra}</small>`}
              </div>
              ${derecha}
            </div>`;
        }).join('')}
      </div>`).join('');
  }

  // La lista de la compra, agrupada también por secciones
  function htmlLista() {
    const lista = obtenerLista();
    const ids = Object.keys(lista);

    let html = `<div class="lista-compra"><div class="lista-cabecera"><h2 class="titulo-bloque">Tu lista de la compra</h2><span>${ids.length}</span></div>`;

    if (ids.length === 0) {
      html += '<p class="aviso">Está vacía. Marca arriba lo que te falte, o desde los ingredientes de una receta.</p></div>';
      return html;
    }

    const enLista = ingredientes.filter((ing) => lista[ing.id]);
    html += agruparPorSeccion(enLista).map(([seccion, items]) => `
      <h3>${seccion}</h3>
      ${items.map((ing) => {
        const item = lista[ing.id];
        return `
          <button type="button" class="producto ${item.tachado ? 'tachado' : ''}" data-accion="tachar" data-id="${ing.id}">
            <span class="casilla">${item.tachado ? '✓' : ''}</span>
            <span class="producto-texto"><span>${ing.nombre}</span><small>${textoOrigen(item)}</small></span>
            <span class="producto-cantidad">${textoCantidad(ing.id, item.cantidad)}</span>
          </button>`;
      }).join('')}`).join('');

    html += '<button type="button" class="vaciar" data-accion="vaciar">Vaciar lista</button></div>';
    return html;
  }

  // ---------- Clics ----------

  function alPulsar(evento) {
    const boton = evento.target.closest('[data-modo], [data-accion]');
    if (!boton) return;

    if (boton.dataset.modo) {
      modo = boton.dataset.modo;
      pintar();
      return;
    }

    const id = boton.dataset.id;
    const lista = obtenerLista();

    switch (boton.dataset.accion) {
      case 'tengo':
        tengo.has(id) ? tengo.delete(id) : tengo.add(id);
        localStorage.setItem(CLAVE_NEVERA, JSON.stringify([...tengo]));
        pintar();
        break;
      case 'ver':
        irAReceta(boton.dataset.receta);
        break;
      case 'anadir':
        agregar(id, 1, 'despensa');
        break;
      case 'mas':
        // Si lo añadió una receta y no la despensa, compra.js mostrará el aviso de "ya lo tienes"
        if (lista[id] && !lista[id].origenes.includes('despensa')) {
          agregar(id, 1, 'despensa');
        } else {
          cambiarCantidad(id, 1);
        }
        break;
      case 'menos':
        cambiarCantidad(id, -1);
        break;
      case 'tachar':
        alternarTachado(id);
        break;
      case 'vaciar':
        if (confirm('¿Vaciar toda la lista de la compra?')) vaciar();
        break;
    }
  }
}

// ---------- Ayudantes ----------

// Agrupa los ingredientes por sección (en el orden del súper) y alfabéticamente dentro de cada una.
// Devuelve algo así: [['Verduras', [calabacín, patata...]], ['Carnes', [...]]]
function agruparPorSeccion(ingredientes) {
  const mapa = new Map();
  ingredientes.forEach((ing) => {
    const seccion = ing.seccion || 'Otros';
    if (!mapa.has(seccion)) mapa.set(seccion, []);
    mapa.get(seccion).push(ing);
  });

  const posicion = (seccion) => {
    const i = ORDEN_SECCIONES.indexOf(seccion);
    return i === -1 ? ORDEN_SECCIONES.length : i;
  };

  return [...mapa.entries()]
    .sort(([a], [b]) => posicion(a) - posicion(b) || a.localeCompare(b, 'es'))
    .map(([seccion, lista]) => [seccion, lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))]);
}

function leerNevera() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_NEVERA)) || [];
  } catch {
    return [];
  }
}
