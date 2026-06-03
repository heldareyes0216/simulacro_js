export function renderDashboard(user) {
  return `
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
      <span class="text-xl font-black text-indigo-600 tracking-tight">🚀 Panel de Control</span>
      <div class="flex items-center gap-4">
        <span class="text-sm text-slate-600">Bienvenido, <strong class="text-slate-900">${user.name}</strong> (${user.role.toUpperCase()})</span>
        <button id="btn-logout" class="text-sm border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl font-medium transition">
          Cerrar Sesión
        </button>
      </div>
    </nav>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
      <div id="entity-view-container"></div>
    </div>
  `;
}