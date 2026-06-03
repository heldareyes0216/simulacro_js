export function renderLogin() {
  return `
    <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div class="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/80 w-full max-w-md">
        <div class="text-center mb-6">
          <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">Riwi Projects</h2>
          <p class="text-sm text-slate-500 mt-2">Ingresa tus credenciales autorizadas</p>
        </div>
        
        <form id="login-form" class="space-y-5">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1">Correo Electrónico</label>
            <input type="email" id="email" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" placeholder="usuario@test.com" required>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1">Contraseña</label>
            <input type="password" id="password" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" placeholder="••••••" required>
          </div>
          <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold py-3 rounded-xl shadow-md transition transform hover:-translate-y-0.5">
            Ingresar
          </button>
        </form>
      </div>
    </div>
  `;
}