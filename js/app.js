// app.js: el "director". Es el único script que carga index.html.
// Pide los datos una sola vez, se los reparte a cada parte y gestiona el cambio de pestañas.

// Traemos las funciones que necesitamos de otros archivos
import { cargarDatos } from './datos.js';
import { iniciarLista } from './lista.js';
import { iniciarDespensa } from './despensa.js';
import { iniciarCompra } from './compra.js';
import { iniciarCocina } from './cocina.js';

// ---------- Pestañas ----------

const botonesPestana = document.querySelectorAll('[data-pestana]');

// Muestra la sección cuyo id recibe y esconde las demás. No recarga nada.
function mostrarPestana(id) {
  document.querySelectorAll('main > section').forEach((seccion) => {
    seccion.hidden = seccion.id !== id;
  });
  botonesPestana.forEach((boton) => {
    boton.classList.toggle('activo', boton.dataset.pestana === id);
  });
}

botonesPestana.forEach((boton) => {
  boton.addEventListener('click', () => mostrarPestana(boton.dataset.pestana));
});

// Al abrir la página, empezamos en Recetas
mostrarPestana('pestana-recetas');

// ---------- Datos y reparto ----------

try {
  // Pedimos los datos una sola vez. "await" espera a que lleguen antes de seguir.
  const datos = await cargarDatos();

  // 1. La libreta de la compra necesita conocer los ingredientes (nombres y unidades)
  iniciarCompra(datos.ingredientes);

  // 2. La pestaña Recetas. Nos devuelve abrirReceta para poder usarla desde la Despensa.
  const recetas = iniciarLista(datos);

  // 2b. Modo cocina y tachar pasos (escucha los clics en las recetas que acaba de pintar lista.js)
  iniciarCocina();

  // 3. La pestaña Despensa. Le damos una forma de saltar a una receta concreta.
  iniciarDespensa(datos, {
    irAReceta(id) {
      mostrarPestana('pestana-recetas');
      recetas.abrirReceta(id);
    },
  });
} catch (error) {
  // Si algo falla (por ejemplo, abrir el HTML con doble clic en vez de con Live Server),
  // lo mostramos en la página en lugar de dejarla en blanco.
  document.querySelector('#lista-recetas').innerHTML =
    `<p class="aviso">No se pudieron cargar las recetas: ${error.message}</p>`;
  console.error(error);
}
