export function renderDashboard(user) {
  return `
    <nav class="navbar navbar-expand-lg bg-white shadow-sm px-4 border-bottom">
      <div class="container-fluid">
        <span class="navbar-brand fw-bold text-indigo">🚀 Panel de Control</span>
        <div class="d-flex align-items-center gap-3">
          <span class="text-muted small">Bienvenido, <strong class="text-dark">${user.name}</strong> (${user.role.toUpperCase()})</span>
          <button id="btn-logout" class="btn btn-outline-danger btn-sm px-3 rounded-2">Cerrar Sesión</button>
        </div>
      </div>
    </nav>

    <div class="container mt-5">
      <div class="row" id="entity-view-container"></div>
    </div>
  `;
}