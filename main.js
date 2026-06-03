import { router } from "./src/router/router.js";

// EXPLICACIÓN: Apenas el navegador termine de estructurar el index.html original,
// ejecutamos la función del enrutador central para saber qué pantalla inyectar.
window.addEventListener("DOMContentLoaded", () => {
  router();
});