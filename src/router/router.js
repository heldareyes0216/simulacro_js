import { hasRole, isAuthenticated } from "../utils/guards.js";
import { renderLogin } from "../views/login.js";
import { renderDashboard } from "../views/dashboard.js";
import { renderEntityTable } from "../views/entity.js";
import { loginService } from "../services/auth.js";
import { getAllProjects, deleteProjectById } from "../services/entity.js";
// 🟢 Corregido a doble "s" en saveUserSession para que coincida con tu storage.js
import { saveUserSession, clearUserSession, getUserSession } from "../utils/storage.js";

const app = document.getElementById("app");

// Función enrutadora central
// Función enrutadora central
export async function router() {
    if (!isAuthenticated()) {
        app.innerHTML = renderLogin();
        
        // 🟢 LE DAMOS UN MICRO-RESPIRO AL NAVEGADOR PARA ASEGURAR QUE EL LOGIN YA EXISTE
        setTimeout(() => {
            initLoginLogic(); 
        }, 0);
        
        return; 
    }

    const user = getUserSession();
    app.innerHTML = renderDashboard(user);

    // Inyectamos la tabla de proyectos dentro del contenedor interno
    await loadAndRenderEntity();

    // Activamos los oídos globales (como el botón de deslogueo)
    initDashboardGlobalLogic();
}

// Controlador lógico: inicio de sesión
function initLoginLogic() {
    const form = document.getElementById("login-form");
    if (!form) return; // Control de seguridad

    form.addEventListener("submit", async (event) => {
        event.preventDefault(); 

        const emailValue = document.getElementById("email").value.trim();
        const passwordValue = document.getElementById("password").value.trim();

        try {
            const user = await loginService(emailValue, passwordValue);
            
            if (!user) {
                alert("Error de autenticación: Correo o contraseña incorrectos.");
                return;
            }

            // 🟢 Corregido con doble "s"
            saveUserSession(user);
            router(); 
        } catch (error) {
            alert("Hubo un error crítico en la conexión. Intenta más tarde.");
        }
    });
}

// Async controller: carga de entidad y pintado
async function loadAndRenderEntity() {
    // 🟢 CORREGIDO: Cambiada la "r" por la "t" para que busque "entity-view-container"
    const entityContainer = document.getElementById("entity-view-container");
    if (!entityContainer) return;

    const projectList = await getAllProjects();

    // 🟢 CORREGIDO: Le pasamos "projectList" dentro del paréntesis para que la vista pueda dibujar las filas
    entityContainer.innerHTML = renderEntityTable(projectList);

    if (hasRole("manager")) {
        initManagerFeatures();
    }
}

// Controlador exclusivo: eventos de eliminación
function initManagerFeatures() {
  const deleteButtons = document.querySelectorAll(".btn-delete");
  
  deleteButtons.forEach(btn => {
    btn.addEventListener("click", async (event) => {
      const idToDelete = event.target.getAttribute("data-id");
      const confirmAction = confirm("¿Estás completamente segura de eliminar este proyecto?");
      
      if (confirmAction) {
        const isDeleted = await deleteProjectById(idToDelete);
        
        if (isDeleted) {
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
  const btnLogout = document.getElementById("btn-logout");
  if (!btnLogout) return;

  btnLogout.addEventListener("click", () => {
    clearUserSession(); 
    router(); 
  });   
}