import { hasRole } from "../utils/guards.js";

export function renderEntityTable(projects) {
  const isManager = hasRole("manager");

  return `
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <h3 class="text-2xl font-bold text-slate-900 tracking-tight">Listado de Proyectos Activos</h3>
      ${isManager ? `
        <button class="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm text-sm transition" id="btn-create">
          + Crear Proyecto
        </button>
      ` : ""}
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th class="px-6 py-4">Proyecto</th>
              <th class="px-6 py-4">Descripción</th>
              <th class="px-6 py-4">Estado</th>
              <th class="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 text-sm">
            ${projects.map(project => `
              <tr class="hover:bg-slate-50/80 transition">
                <td class="px-6 py-4 font-bold text-slate-900">${project.name}</td>
                <td class="px-6 py-4 text-slate-500 max-w-xs truncate">${project.description}</td>
                <td class="px-6 py-4">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                    project.status === 'Completed' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }">
                    ${project.status}
                  </span>
                </td>
                <td class="px-6 py-4 text-right space-x-2">
                  ${isManager ? `
                    <button class="text-indigo-600 hover:text-indigo-900 font-semibold text-xs btn-edit" data-id="${project.id}">Editar</button>
                    <button class="text-red-600 hover:text-red-900 font-semibold text-xs btn-delete" data-id="${project.id}">Eliminar</button>
                  ` : `
                    <span class="text-slate-400 text-xs italic">Sólo Lectura</span>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}