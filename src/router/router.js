// src/router/router.js
import { hasRole, isAuthenticated } from "../utils/guards.js";
import { renderLogin } from "../views/login.js";
import { renderDashboard } from "../views/dashboard.js";
import { renderEntityTable } from "../views/entity.js";
import { loginService } from "../services/auth.js";
import { getAllProjects, deleteProjectById, createProject } from "../services/entity.js";
import { saveUserSession, clearUserSession, getUserSession } from "../utils/storage.js";
import { showToast } from "../utils/toasts.js"; 

const app = document.getElementById("app");

// ESTADO GLOBAL DE LA SPA (Paginación y Cache en memoria)
let originalProjects = [];
let currentPage = 1;
const itemsPerPage = 5; // Muestra los proyectos de 5 en 5

export async function router() {
    if (!isAuthenticated()) {
        app.innerHTML = renderLogin();
        setTimeout(() => { initLoginLogic(); }, 0);
        return; 
    }

    const user = getUserSession();
    app.innerHTML = renderDashboard(user);

    setTimeout(async () => {
        initDashboardGlobalLogic();
        await loadAndRenderEntity();
    }, 0);
}

function initLoginLogic() {
    const form = document.getElementById("login-form");
    if (!form) return; 

    form.addEventListener("submit", async (event) => {
        event.preventDefault(); 
        const emailValue = document.getElementById("email").value.trim();
        const passwordValue = document.getElementById("password").value.trim();

        try {
            const user = await loginService(emailValue, passwordValue);
            if (!user) {
                showToast("Credenciales incorrectas (Revisa manager@test.com o user@test.com).", "error");
                return;
            }
            saveUserSession(user);
            showToast(`¡Conectado como ${user.name}!`);
            router(); 
        } catch (error) {
            showToast("Error de conexión con el servidor.", "error");
        }
    });
}

// =========================================================================
// INTERRUPTOR CENTRAL: LOADER, DOBLE FILTRADO Y PAGINACIÓN FLUIDA
// =========================================================================
async function loadAndRenderEntity() {
    try {
        const entityContainer = document.getElementById("entity-view-container");
        if (!entityContainer) return;

        // 1. ⚙️ EFECTO LOADER: Spinner animado antes de invocar la API
        entityContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center py-16 space-y-4">
                <div class="animate-spin rounded-full h-12 w-12 border-4 border-indigo-100 border-t-indigo-600"></div>
                <p class="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">Sincronizando con el servidor...</p>
            </div>
        `;

        // Petición real HTTP
        originalProjects = await getAllProjects() || [];
        currentPage = 1; 

        // Pintamos el cascarón de la vista (Inputs de búsqueda y botones base)
        entityContainer.innerHTML = renderEntityTable(originalProjects);

        const searchInput = document.getElementById("project-search");
        const statusFilter = document.getElementById("status-filter");

        // 2. ⚙️ NÚCLEO DE FILTRADO COMBINADO Y PAGINACIÓN AUTOMÁTICA
        function filtrarYCalcularPagina() {
            const queryText = searchInput ? searchInput.value.toLowerCase().trim() : "";
            const statusSelected = statusFilter ? statusFilter.value : "all";

            // A) Filtro de datos cruzado
            const proyectosFiltrados = originalProjects.filter(project => {
                const matchesSearch = project.name.toLowerCase().includes(queryText) || 
                                      project.description.toLowerCase().includes(queryText);
                const matchesStatus = (statusSelected === "all") || (project.status === statusSelected);
                return matchesSearch && matchesStatus;
            });

            // B) Cálculos matemáticos de la Paginación
            const totalItems = proyectosFiltrados.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            
            if (currentPage > totalPages) currentPage = totalPages;
            if (currentPage < 1) currentPage = 1;

            const baseIndex = (currentPage - 1) * itemsPerPage;
            const proyectosSegmentados = proyectosFiltrados.slice(baseIndex, baseIndex + itemsPerPage);

            // C) Renderizado dinámico del cuerpo de la tabla (tbody)
            const tbody = entityContainer.querySelector("tbody");
            if (tbody) {
                if (proyectosSegmentados.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-8 text-center text-slate-400 italic dark:text-slate-500">Ningún proyecto coincide con los criterios.</td></tr>`;
                } else {
                    tbody.innerHTML = proyectosSegmentados.map(project => `
                      <tr class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                        <td class="px-6 py-4 font-bold text-slate-900 dark:text-white">${project.name}</td>
                        <td class="px-6 py-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">${project.description}</td>
                        <td class="px-6 py-4">
                          <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            project.status === 'Completed' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900' 
                              : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900'
                          }">
                            ${project.status}
                          </span>
                        </td>
                        <td class="px-6 py-4 text-right space-x-2">
                          ${hasRole("manager") ? `
                            <button class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-200 font-semibold text-xs btn-edit" data-id="${project.id}">Editar</button>
                            <button class="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-200 font-semibold text-xs btn-delete" data-id="${project.id}">Eliminar</button>
                          ` : `
                            <span class="text-slate-400 dark:text-slate-500 text-xs italic">Sólo Lectura</span>
                          `}
                        </td>
                      </tr>
                    `).join('');
                }
            }

            // D) Actualización de la barra de control de paginación inferior
            const infoText = document.getElementById("pagination-info");
            const btnPrev = document.getElementById("btn-prev-page");
            const btnNext = document.getElementById("btn-next-page");

            if (infoText) infoText.textContent = `Página ${currentPage} de ${totalPages} (${totalItems} proyectos)`;
            if (btnPrev) btnPrev.disabled = (currentPage === 1);
            if (btnNext) btnNext.disabled = (currentPage === totalPages);

            // Reactivamos los oyentes locales de las nuevas filas inyectadas
            if (hasRole("manager")) initManagerFeatures();
        }

        // Oyentes reactivos para Buscador y Filtro por Estado
        if (searchInput) searchInput.addEventListener("input", () => { currentPage = 1; filtrarYCalcularPagina(); });
        if (statusFilter) statusFilter.addEventListener("change", () => { currentPage = 1; filtrarYCalcularPagina(); });

        // Oyentes para cambiar de página
        document.getElementById("btn-prev-page").addEventListener("click", () => { if (currentPage > 1) { currentPage--; filtrarYCalcularPagina(); } });
        document.getElementById("btn-next-page").addEventListener("click", () => { currentPage++; filtrarYCalcularPagina(); });

        // Disparo inicial
        filtrarYCalcularPagina();

    } catch (error) {
        console.error("Fallo general en la carga de la entidad:", error);
    }
}

// =========================================================================
// CAPA CRUD: CONTROLADORES Y VALIDACIONES AVANZADAS (REGEX)
// =========================================================================
function initManagerFeatures() {
    const deleteButtons = document.querySelectorAll(".btn-delete");
    const editButtons = document.querySelectorAll(".btn-edit");
    const btnCreate = document.getElementById("btn-create");

    // A) FORMULARIO CREAR CON CAPA DE CONTROL INTEGRADA
    if (btnCreate) {
        btnCreate.addEventListener("click", () => {
            document.getElementById("entity-view-container").innerHTML = `
                <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-md mx-auto">
                    <h4 class="text-xl font-bold text-slate-900 dark:text-white mb-4">Registrar Nuevo Proyecto</h4>
                    <form id="create-project-form" class="space-y-4">
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Nombre del Proyecto</label>
                            <input type="text" id="new-project-name" class="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white rounded-xl focus:outline-none" required>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Descripción</label>
                            <textarea id="new-project-desc" class="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white rounded-xl focus:outline-none" rows="3" required></textarea>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Estado Inicial</label>
                            <select id="new-project-status" class="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white rounded-xl focus:outline-none">
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                        <div class="flex justify-end space-x-2 pt-2">
                            <button type="button" id="btn-cancel-create" class="px-4 py-2 text-sm font-semibold text-slate-500">Cancelar</button>
                            <button type="submit" class="bg-indigo-600 text-white font-semibold px-4 py-2 rounded-xl text-sm">Guardar Proyecto</button>
                        </div>
                    </form>
                </div>
            `;

            document.getElementById("btn-cancel-create").addEventListener("click", () => router());

            const createForm = document.getElementById("create-project-form");
            createForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const name = document.getElementById("new-project-name").value.trim();
                const description = document.getElementById("new-project-desc").value.trim();
                const status = document.getElementById("new-project-status").value;

                // 🚨 VALIDACIONES AVANZADAS (Reglas de negocio + Regex)
                const textRegex = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s\-\_]+$/;

                if (name.length < 5 || name.length > 40) {
                    showToast("El nombre debe tener entre 5 y 40 caracteres.", "error");
                    return;
                }
                if (!textRegex.test(name)) {
                    showToast("El nombre contiene caracteres especiales prohibidos.", "error");
                    return;
                }
                if (description.split(/\s+/).length < 3) {
                    showToast("La descripción debe estructurarse con al menos 3 palabras.", "error");
                    return;
                }

                const success = await createProject({ name, description, status });
                if (success) {
                    showToast("¡Proyecto guardado!");
                    router();
                } else {
                    showToast("Fallo al guardar en el servidor.", "error");
                }
            });
        });
    }
  
    // B) CONFIRMACIÓN ESTILIZADA EN LÍNEA PARA ELIMINACIÓN
    deleteButtons.forEach(btn => {
        btn.addEventListener("click", async (event) => {
            const idToDelete = event.currentTarget.getAttribute("data-id"); 
            const row = event.currentTarget.closest("tr");
            if (!row) return;

            const originalRowHTML = row.innerHTML;

            row.innerHTML = `
                <td colspan="4" class="px-6 py-4 bg-red-50 dark:bg-red-950/20 transition-all">
                    <div class="flex items-center justify-between">
                        <span class="text-red-700 dark:text-red-400 font-medium text-xs">
                            ⚠️ ¿Confirmas la remoción física de este registro?
                        </span>
                        <div class="space-x-3">
                            <button id="btn-cancel-delete-${idToDelete}" class="text-slate-500 hover:text-slate-700 text-xs font-bold">Cancelar</button>
                            <button id="btn-confirm-delete-${idToDelete}" class="bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm">Eliminar</button>
                        </div>
                    </div>
                </td>
            `;

            document.getElementById(`btn-cancel-delete-${idToDelete}`).addEventListener("click", () => {
                row.innerHTML = originalRowHTML;
                initManagerFeatures(); 
            });

            document.getElementById(`btn-confirm-delete-${idToDelete}`).addEventListener("click", async () => {
                const isDeleted = await deleteProjectById(idToDelete);
                if (isDeleted) {
                    showToast("Registro eliminado con éxito.");
                    router(); 
                } else {
                    showToast("Fallo en la comunicación.", "error");
                    router();
                }
            });
        });
    });

    // C) EDICIÓN CON PARÁMETROS PROTEGIDOS
    editButtons.forEach(btn => {
        btn.addEventListener("click", async (event) => {
            const idToEdit = event.currentTarget.getAttribute("data-id");
            const project = originalProjects.find(p => String(p.id) === String(idToEdit));
            if (!project) return;

            const entityContainer = document.getElementById("entity-view-container");
            entityContainer.innerHTML = `
                <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-md mx-auto">
                    <h4 class="text-xl font-bold text-slate-900 dark:text-white mb-4">Editar Proyecto</h4>
                    <form id="edit-project-form" class="space-y-4">
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Nombre</label>
                            <input type="text" id="edit-project-name" value="${project.name}" class="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white rounded-xl focus:outline-none" required>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Descripción</label>
                            <textarea id="edit-project-desc" class="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white rounded-xl focus:outline-none" rows="3" required>${project.description}</textarea>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Estado</label>
                            <select id="edit-project-status" class="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white rounded-xl focus:outline-none">
                                <option value="In Progress" ${project.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                                <option value="Completed" ${project.status === 'Completed' ? 'selected' : ''}>Completed</option>
                            </select>
                        </div>
                        <div class="flex justify-end space-x-2 pt-2">
                            <button type="button" id="btn-cancel-edit" class="px-4 py-2 text-sm font-semibold text-slate-500">Cancelar</button>
                            <button type="submit" class="bg-indigo-600 text-white font-semibold px-4 py-2 rounded-xl text-sm">Actualizar</button>
                        </div>
                    </form>
                </div>
            `;

            document.getElementById("btn-cancel-edit").addEventListener("click", () => router());

            document.getElementById("edit-project-form").addEventListener("submit", async (e) => {
                e.preventDefault();
                const name = document.getElementById("edit-project-name").value.trim();
                const description = document.getElementById("edit-project-desc").value.trim();
                const status = document.getElementById("edit-project-status").value;

                if (name.length < 5) {
                    showToast("El nombre debe poseer mínimo 5 caracteres.", "error");
                    return;
                }

                const response = await fetch(`http://localhost:3000/projects/${idToEdit}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, description, status })
                });

                if (response.ok) {
                    showToast("Proyecto modificado correctamente.");
                    router();
                } else {
                    showToast("Error en la sincronización.", "error");
                }
            });
        });
    });
}

// =========================================================================
// ENTORNO GLOBAL WINDOW: CONTROL TOTAL DE DARK MODE Y LOGOUT INMORTAL
// =========================================================================
function initDashboardGlobalLogic() {
    // Sincronización visual del tema antes del clic
    if (localStorage.getItem("theme") === "dark") {
        document.documentElement.classList.add("dark");
    } else {
        document.documentElement.classList.remove("dark");
    }

    window.onclick = function(event) {
        // A) MANEJADOR DEL DARK MODE REVOLUCIONARIO
        const btnTheme = event.target.closest("#btn-theme");
        if (btnTheme) {
            const isDark = document.documentElement.classList.toggle("dark");
            localStorage.setItem("theme", isDark ? "dark" : "light");
            showToast(`Modo ${isDark ? "Oscuro" : "Claro"} configurado.`);
            return;
        }

        // B) MANEJADOR DE LOGOUT FÍSICO INMORTAL
        const botonSaliendo = event.target.closest("#btn-logout") || event.target.closest(".btn-logout");
        if (botonSaliendo) {
            event.preventDefault(); 
            localStorage.removeItem("user_session"); 
            sessionStorage.clear();
            window.location.reload();
        }
    };
}