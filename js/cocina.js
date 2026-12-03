// cocina.js: el "modo cocina" de las recetas. Hace dos cosas:
//   1. Tachar pasos: al tocar un paso, se tacha (y al tocarlo otra vez, se destacha).
//   2. Modo cocina: un botón en cada receta que pide al navegador que NO apague la pantalla
//      mientras cocinas (Wake Lock API) y pone los pasos en letra grande.
//
// No pinta nada: los botones y los pasos los pinta lista.js. Este archivo solo
// "escucha" los clics dentro de la lista de recetas y reacciona.
// Nada se guarda: al recargar la página, los pasos vuelven a estar sin tachar.

// El "candado" que mantiene la pantalla encendida. null = no tenemos ninguno.
let candado = null;

// La receta (<details>) que está ahora mismo en modo cocina. null = ninguna.
let recetaCocinando = null;

// ¿El navegador conoce la Wake Lock API? (Firefox antiguo, por ejemplo, no)
const hayWakeLock = 'wakeLock' in navigator;

// Única función que exportamos: app.js la llama una vez, después de que lista.js pinte las recetas.
export function iniciarCocina() {
  const contenedorLista = document.querySelector('#lista-recetas');

  // Un solo "oyente" para toda la lista (delegación de eventos):
  // miramos qué se ha tocado y decidimos qué hacer.
  contenedorLista.addEventListener('click', (evento) => {
    const paso = evento.target.closest('.paso');
    if (paso) {
      tacharPaso(paso);
      return;
    }

    const boton = evento.target.closest('.boton-cocina');
    if (boton) {
      const receta = boton.closest('.receta');
      if (receta === recetaCocinando) {
        salirModoCocina();
      } else {
        entrarModoCocina(receta);
      }
    }
  });

  // Si la receta en modo cocina se cierra (por abrir otra o pinchar fuera), salimos del modo.
  // El evento "toggle" no "burbujea", por eso lo escuchamos en la fase de captura (el true del final).
  contenedorLista.addEventListener('toggle', (evento) => {
    if (evento.target === recetaCocinando && !recetaCocinando.open) {
      salirModoCocina();
    }
  }, true);

  // El navegador SUELTA el candado solo cuando cambias de pestaña o minimizas.
  // Al volver a la página, si seguías en modo cocina, lo pedimos otra vez.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && recetaCocinando && !candado) {
      pedirCandado();
    }
  });
}

// ---------- Tachar pasos ----------

function tacharPaso(paso) {
  // toggle: si no tenía la clase "hecho", se la pone; si la tenía, se la quita.
  // Devuelve true si la ha puesto.
  const hecho = paso.classList.toggle('hecho');
  // aria-pressed avisa a los lectores de pantalla de que el botón está "pulsado"
  paso.setAttribute('aria-pressed', hecho);
}

// ---------- Modo cocina ----------

async function entrarModoCocina(receta) {
  // Solo una receta en modo cocina a la vez
  if (recetaCocinando) salirModoCocina();

  recetaCocinando = receta;
  receta.classList.add('cocinando'); // el CSS pone los pasos en grande
  pintarBoton(receta, true);

  const aviso = receta.querySelector('.aviso-cocina');
  if (!hayWakeLock) {
    aviso.textContent = 'Este navegador no puede mantener la pantalla encendida. Los pasos se ven en grande igualmente.';
    return;
  }

  const conseguido = await pedirCandado();
  // Mientras esperábamos al navegador, quizá saliste del modo cocina: entonces lo soltamos ya
  if (recetaCocinando !== receta) {
    soltarCandado();
    return;
  }
  aviso.textContent = conseguido
    ? 'La pantalla no se apagará mientras cocinas.'
    : 'No se pudo mantener la pantalla encendida (necesita https o localhost). Los pasos se ven en grande igualmente.';
}

function salirModoCocina() {
  const receta = recetaCocinando;
  recetaCocinando = null;
  soltarCandado();

  receta.classList.remove('cocinando');
  pintarBoton(receta, false);
  receta.querySelector('.aviso-cocina').textContent = '';
}

// Cambia el texto y el estado del botón de una receta
function pintarBoton(receta, activo) {
  const boton = receta.querySelector('.boton-cocina');
  boton.classList.toggle('activo', activo);
  boton.setAttribute('aria-pressed', activo);
  boton.textContent = activo ? '🍳 Salir del modo cocina' : '🍳 Modo cocina';
}

// ---------- Wake Lock: el "candado" de la pantalla ----------

// Pide el candado. Devuelve true si lo consigue y false si el navegador dice que no.
async function pedirCandado() {
  if (!hayWakeLock) return false;
  try {
    // 'screen' = mantener la PANTALLA encendida. "await" espera la respuesta del navegador.
    candado = await navigator.wakeLock.request('screen');
    // Si el navegador lo suelta por su cuenta (cambias de pestaña), lo apuntamos
    candado.addEventListener('release', () => {
      candado = null;
    });
    return true;
  } catch (error) {
    // Puede fallar si la página no es https/localhost, o si hay poca batería en algunos móviles
    console.warn('Wake Lock no disponible:', error.message);
    candado = null;
    return false;
  }
}

function soltarCandado() {
  if (candado) {
    candado.release(); // devolvemos el candado: la pantalla ya puede apagarse
    candado = null;
  }
}
