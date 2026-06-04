// src/views/dashboard.js
export function renderDashboard(user) {
  return `
    <div class="min-h-screen bg-slate-50 flex flex-col">
      <nav class="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
        <div class="flex items-center space-x-3">
          <div class="bg-indigo-600 p-2 rounded-xl text-white font-bold text-lg tracking-wider">SP</div>
          <h1 class="text-xl font-bold text-slate-800 hidden sm:block">Gestor de Proyectos</h1>
        </div>
        
        <div class="flex items-center space-x-4">
          <div class="text-right hidden md:block">
            <p class="text-sm font-bold text-slate-900">${user.name}</p>
            <p class="text-xs text-slate-500 capitalize font-medium">${user.role}</p>
          </div>
          
          <button id="btn-logout" class="btn-logout bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-4 py-2 rounded-xl text-sm transition">
            Cerrar Sesión
          </button>
        </div>
      </nav>

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <div id="entity-view-container"></div>
      </main>
    </div>
  `;
}