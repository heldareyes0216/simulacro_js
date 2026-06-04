// EXPLICACIÓN: Trae todos los usuarios y busca la coincidencia exacta usando JavaScript (.find)
export async function loginService(email, password) {
  try {
    // 1. Traemos la lista completa de usuarios de forma limpia
    const response = await fetch("http://localhost:3000/users");
    
    if (!response.ok) throw new Error("Error de conexión con el servidor");

    const users = await response.json();
    
    // 2. Buscamos manualmente con JS. Usamos .toLowerCase() y .trim() para evitar errores de escritura
    const userFound = users.find(user => 
      user.email.toLowerCase().trim() === email.toLowerCase().trim() && 
      String(user.password).trim() === String(password).trim()
    );
    
    // String(user.password) convierte cualquier número del db.json a texto automáticamente,
    // rompiendo el problema de si lleva o no comillas en la base de datos.

    // 3. Si lo encuentra lo devuelve, si no, devuelve null
    return userFound || null;

  } catch (error) {
    console.error("Error crítico en loginService:", error);
    return null;
  }
}