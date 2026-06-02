import { getUserSession } from "./storage.js";

// válida si hay alguna sesión guardada. Devuelve true o false 
export function isAuthenticated() {
    return getUserSession() !== null;
}

// válida si la persona conectada cumple con el rol necesario para una acción
export function hasRole(requiredRole) {
    const user = getUserSession();
    if (!user) return false; // si no hay ni siquiera sesión denegado de inmediato
    return user.role === requiredRole;
}