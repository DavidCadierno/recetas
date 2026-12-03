// compra.js: la "libreta" única de la lista de la compra.
// lista.js (desde las recetas) y despensa.js (desde la despensa) le PIDEN añadir cosas,
// pero solo este archivo escribe en la lista: comprueba duplicados, lanza el aviso
// y la guarda en la memoria del navegador (localStorage), así cada persona tiene la suya.

const CLAVE = 'recetario-compra';

// Fichas de ingredientes (id → ficha), para saber su nombre y su unidad de compra
let fichas = new Map();

// La lista. Ejemplo: { patata: { cantidad: 2, origenes: ['Tortilla de patatas', 'despensa'], tachado: false } }
let lista = leerLista();

// Funciones a las que avisamos cada vez que la lista cambia, para que se vuelvan a pintar
const oyentes = [];

// ---------- Guardar y recuperar ----------

function leerLista() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {};
  } catch {
    return {}; // si lo guardado está roto, empezamos con la lista vacía
  }
}

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(lista));
  oyentes.forEach((avisar) => avisar());
}

// ---------- Lo que pueden usar los demás archivos ----------

export function iniciarCompra(ingredientes) {
  fichas = new Map(ingredientes.map((ing) => [ing.id, ing]));
}

// Para que otros archivos se enteren cuando la lista cambie
export function alCambiar(funcion) {
  oyentes.push(funcion);
}

export function obtenerLista() {
  return lista;
}

// ¿Este ingrediente está en la lista porque lo añadió este origen (una receta o "despensa")?
export function vieneDe(id, origen) {
  return Boolean(lista[id] && lista[id].origenes.includes(origen));
}

// "2 kg", "1 docena", "3 paquetes"...
export function textoCantidad(id, cantidad) {
  const unidad = fichas.get(id)?.unidadCompra || 'ud';
  const numero = redondear(cantidad);
  // Las abreviaturas (kg, ud, l) no cambian; las palabras sí: docena → docenas
  const sinPlural = ['kg', 'g', 'ud', 'l', 'ml'];
  const plural = numero !== 1 && !sinPlural.includes(unidad) ? 's' : '';
  return `${numero} ${unidad}${plural}`;
}

// Texto pequeño bajo cada producto: "para: tortilla de patatas · desde la despensa"
export function textoOrigen(item) {
  const recetas = item.origenes.filter((o) => o !== 'despensa').map((o) => o.toLowerCase());
  const partes = [];
  if (recetas.length) partes.push('para: ' + recetas.join(', '));
  if (item.origenes.includes('despensa')) partes.push('desde la despensa');
  return partes.join(' · ');
}

// Pedir que se añada algo. Si ya estaba, en vez de sumar sin más, pregunta con el aviso.
export async function agregar(id, cantidad, origen) {
  const actual = lista[id];

  if (!actual) {
    lista[id] = { cantidad, origenes: [origen], tachado: false };
    guardar();
    return;
  }

  const respuesta = await preguntar(id, cantidad, actual);
  if (respuesta === 'sumar') {
    actual.cantidad = redondear(actual.cantidad + cantidad);
    if (!actual.origenes.includes(origen)) actual.origenes.push(origen);
    actual.tachado = false;
    guardar();
  }
}

// Botones - y + (no preguntan: es un cambio que haces a propósito sobre algo ya apuntado)
export function cambiarCantidad(id, diferencia) {
  const item = lista[id];
  if (!item) return;
  item.cantidad = redondear(item.cantidad + diferencia);
  if (item.cantidad <= 0) delete lista[id];
  guardar();
}

// Desmarcar desde una receta: se quita ese origen, y si no queda ninguno, el producto entero
export function quitarOrigen(id, origen) {
  const item = lista[id];
  if (!item) return;
  item.origenes = item.origenes.filter((o) => o !== origen);
  if (item.origenes.length === 0) delete lista[id];
  guardar();
}

// En el súper: tachar y destachar
export function alternarTachado(id) {
  if (!lista[id]) return;
  lista[id].tachado = !lista[id].tachado;
  guardar();
}

export function vaciar() {
  lista = {};
  guardar();
}

// ---------- Ayudantes internos ----------

// Evita números raros como 0.30000000000000004
function redondear(numero) {
  return Math.round(numero * 10) / 10;
}

// Abre el <dialog> de index.html y espera a que se pulse un botón.
// Devuelve "sumar" o "dejar" (o "" si se cierra con Escape).
function preguntar(id, cantidad, actual) {
  const dialogo = document.querySelector('#aviso-compra');
  const nombre = (fichas.get(id)?.nombre || id).toLowerCase();
  const desde = actual.origenes
    .map((o) => (o === 'despensa' ? 'la despensa' : `la receta «${o}»`))
    .join(' y ');

  dialogo.querySelector('.aviso-titulo').textContent =
    `Ya tienes ${textoCantidad(id, actual.cantidad)} de ${nombre} en la lista`;
  dialogo.querySelector('.aviso-texto').textContent = `Lo añadiste desde ${desde}.`;
  dialogo.querySelector('[value="sumar"]').textContent =
    `Sumar (total ${textoCantidad(id, actual.cantidad + cantidad)})`;

  dialogo.returnValue = '';
  dialogo.showModal();

  // Una "promesa" que se cumple cuando el diálogo se cierra
  return new Promise((resolver) => {
    dialogo.addEventListener('close', () => resolver(dialogo.returnValue), { once: true });
  });
}
