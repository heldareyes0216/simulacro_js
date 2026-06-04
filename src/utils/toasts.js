// src/utils/toasts.js
export function showToast(message, type = "success") {
    const toast = document.createElement("div");
    
    // Colores dinámicos adaptados a Tailwind CSS y Dark Mode
    const bgClass = type === "success" 
        ? "bg-emerald-600 dark:bg-emerald-500" 
        : "bg-red-600 dark:bg-red-500";
    
    toast.className = `fixed bottom-5 right-5 ${bgClass} text-white px-5 py-3 rounded-xl shadow-lg z-50 text-sm font-semibold flex items-center gap-2 transition-all duration-300 transform translate-y-10 opacity-0`;
    toast.innerHTML = `<span>${type === "success" ? "✅" : "❌"}</span> ${message}`;
    
    document.body.appendChild(toast);
    
    // Entrada suave
    setTimeout(() => {
        toast.classList.remove("translate-y-10", "opacity-0");
    }, 100);
    
    // Desvanecimiento y destrucción automática a los 3 segundos
    setTimeout(() => {
        toast.classList.add("translate-y-10", "opacity-0");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}