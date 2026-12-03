// datos.js: el "almacén".
// Su único trabajo es leer los tres archivos JSON y entregarlos a quien los pida.

// Lee un archivo JSON y devuelve su contenido ya convertido a objetos de JavaScript.
async function leerJSON(ruta) {
  // fetch pide el archivo al servidor y espera la respuesta
  const respuesta = await fetch(ruta);

  // Si el archivo no existe o hay un fallo (por ejemplo, error 404), avisamos claramente
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${ruta} (error ${respuesta.status})`);
  }

  // .json() convierte el texto del archivo en arrays y objetos
  return respuesta.json();
}

// Carga los tres archivos a la vez y los devuelve juntos en un solo objeto.
// "export" hace que otros archivos (app.js) puedan importar esta función.
export async function cargarDatos() {
  // Promise.all lanza las tres peticiones en paralelo y espera a que terminen todas
  const [categorias, recetas, ingredientes] = await Promise.all([
    leerJSON('data/categorias.json'),
    leerJSON('data/recetas.json'),
    leerJSON('data/ingredientes.json'),
  ]);

  return { categorias, recetas, ingredientes };
}
