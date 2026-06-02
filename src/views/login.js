export function renderLogin() {
  return `
    <div class="container d-flex justify-content-center align-items-center vh-100">
      <div class="card p-5 card-premium animate-fade-in" style="width: 100%; max-width: 410px;">
        <div class="text-center mb-4">
          <h2 class="fw-bold tracking-tight text-dark">Riwi Projects</h2>
          <p class="text-muted small">Ingresa tus credenciales autorizadas</p>
        </div>
        
        <form id="login-form">
          <div class="mb-3">
            <label class="form-label fw-medium text-secondary">Correo Electrónico</label>
            <input type="email" id="email" class="form-control form-control-lg border-light-subtle" placeholder="usuario@test.com" required>
          </div>
          <div class="mb-4">
            <label class="form-label fw-medium text-secondary">Contraseña</label>
            <input type="password" id="password" class="form-control form-control-lg border-light-subtle" placeholder="••••••" required>
          </div>
          <button type="submit" class="btn btn-indigo btn-lg w-100 py-2 shadow-sm">Ingresar</button>
        </form>
      </div>
    </div>
  `;
}