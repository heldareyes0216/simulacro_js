const URL_API = "http://localhost:3000/projects";

// petición GET para descargar todos los proyectos cargados en el servidor
export async function gettAllProjects(URL_API) {
    try {
        const response = await fetch(URL_API);
        if (!response.ok) throw new Error("No se puod obtener la lista de proyectos");
        return await response.json();
    } catch (error) {
        console.error("Error en getAllPrjects:", error);
        return []; // retorna un array vacío para blindar la app y que no se rompa el renderizado
    }
}

// petición DELETE para borrar un proyecto apuntando a su ID único en la URL
export async function deleteProjectById(id) {
    try {
        const response = await fetch(`${URL_API}/${id}`, {
          method: "DELETE"  // método HTTP destructivo
        });
        return response.ok; // devuelve true si está bien
    } catch (error) {
        console.error("Error en deleteProjectbyId:", error);
        return false;
    }
}