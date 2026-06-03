
// guardas el usuario conviertiedo el objeto js a texto plano (JSON)
export function saveUserSession(user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
}

// lee la sesión y, si existe, vuleve a convertir el texto en un objeto js útil
export function getUserSession() {
    const userText =  localStorage.getItem("currentUser");
    return userText ? JSON.parse(userText) : null;
}

// elimina la sesión del almacenamiento para el desloqueo
export function clearUserSession() {
    localStorage.removeItem("curentUser");
}