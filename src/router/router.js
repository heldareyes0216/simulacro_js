import { hasRole, isAuthenticated } from "../utils/guards.js";
import { renderLogin } from "../views/login.js";
import { renderDashboard } from "../views/dashboard.js";
import { renderEntityTable } from "../views/entity.js";
import { loginService } from "../services/auth.js";
import { getAllProjects, deleteProjectById } from "../services/entity.js";
import { saveUserSesion, clearUserSession, getUserSession } from "../utils/storage.js";

const app = document.getElementById("app");

//función enrutadora central
export async function router() {
    // control de acceso: si no no está autenticado, se le deniega el dashboard y se pinta el login
    if (!isAuthenticated()) {
        app.innerHTML =  renderLogin();
        initLoginLogic(); //activamos los formularios del login
        return; //cierre se seguridad; Evita leer las líneas de abajo
    }

    // acceso permitido: recuperamos los datos del usuario conectado 
    const user = getUserSession();

    //estampamos la cáscara del dashborad 
    app.innerHTML = renderDashboard(user);

    //inyectamos la tabla de proyectos dentro del contenedor interno del dasboard 
    await loadAndRenderEntity();

    // activamos los oídos globales (como el botón de deslogueo)
    initDashboardGlobalLogic();
}

// controlador logic: inicio de sesión
function initLoginLogic() {
    const form = document.getElementById("login-form");
    
    form.addEventListener("submit", async (event) => {
        event.preventDefault(); //congela el comportamiento por defecto de recargar la pestaña

        const emailValue = document.getElementById("email").value;
        const passwordValue = document.getElementById("password").value;

        try {
            //consumimos el servicio de login dedicado
            const user = await loginService(emailValue, passwordValue);
            
            if (!user) {
                alert("Error de autenticación: Correo o contraseña incorrectos.");
                return;
            }

            saveUserSesion(user);
            router(); // forzamos el enrutador a volver a evaluar el estado
        } catch (error) {
            alert("Hubo un error crítico en la conexión. Intenta más tarde.");
        }
    });
}

// aysnc contoller:  carga de entidad y pintado
async function loadAndRenderEntity() {
    const entityContainer = document.getElementById("entiry-view-container");

    // cosumimos el servicio para descargar los proyectos vivos de la API 
    const projectList = await getAllProjects();

    //solicitamos a la vista que arme la table y la inscrustamos en la pantalla
    entityContainer.innerHTML = renderEntityTable();

    // control de eventos bajo rol: solo adjuntamos lógica de eliminación si es manager 
    if (hasRole("manager")) {
        initManagerFeatures();
    }
}

// controlador exclusivo: eventos de eliminación
function initManagerFeatures() {
  const deleteButtons = document.querySelectorAll(".btn-delete");
  
  deleteButtons.forEach(btn => {
    btn.addEventListener("click", async (event) => {
      // Capturamos el ID del proyecto guardado en el atributo data-id
      const idToDelete = event.target.getAttribute("data-id");
      
      const confirmAction = confirm("¿Estás completamente segura de eliminar este proyecto?");
      
      if (confirmAction) {
        // Ejecutamos el servicio de borrado remoto
        const isDeleted = await deleteProjectById(idToDelete);
        
        if (isDeleted) {
          // Si el servidor dio el visto bueno, reiniciamos el router para repintar la interfaz actualizada
          router();
        } else {
          alert("No se pudo completar la eliminación en el servidor.");
        }
      }
    });
  });
}

// Lógica para botones estables del Dashboard (Logout)
function initDashboardGlobalLogic() {
  document.getElementById("btn-logout").addEventListener("click", () => {
    clearUserSession(); // Borramos el LocalStorage
    router(); // El router detectará que ya no hay sesión y mandará de golpe al Login
  });   
}