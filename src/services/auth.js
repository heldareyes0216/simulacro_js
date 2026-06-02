// EXPLICACIÓN: Hace la petición fetch a json-server filtrando por email y contraseña
export async function loginService(email, password) {
  try {
    const response = await fetch(`http://localhost:3000/users?email=${email}&password=${password}`);
    
    if (!response.ok) throw new Error("Error de conexión con el servidor");

    const usersFound = await response.json();
    
    // Si la lista de coincidencias viene vacía, el login falló (devolvemos null)
    if (usersFound.length === 0) return null;
    
    // Si lo encontró, retornamos el primer objeto del array
    return usersFound[0];
  } catch (error) {
    console.error("Error crítico en loginService:", error);
    throw error; // Re-lanzamos el error para que el controlador lo gestione
  }
}