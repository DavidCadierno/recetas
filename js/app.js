// app.js: el "director". Es el único script que carga index.html.
// De momento solo pide los datos y los muestra en la consola para comprobar que llegan.

// Traemos la función cargarDatos desde datos.js
import { cargarDatos } from './datos.js';

// Pedimos los datos una sola vez. "await" espera a que lleguen antes de seguir.
const datos = await cargarDatos();

// Comprobación: abre la consola del navegador (F12) para verlos
console.log('Datos cargados:', datos);
