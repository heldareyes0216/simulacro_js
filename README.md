# 🚀 Sistema Gestor de Proyectos - SPA Vanilla JavaScript

¡Bienvenido al **Gestor de Proyectos v2.0**! Esta es una aplicación de página única (SPA) construida enteramente con **JavaScript Vanilla (ES6+)**, estructurada de forma modular y estilizada con **Tailwind CSS**. 

El sistema implementa un flujo completo de autenticación basado en roles, un CRUD robusto conectado a un servidor simulado, y múltiples características avanzadas diseñadas como puntos extra de rendimiento técnico.

---

## 📋 Características Principales & Puntos Extra

La aplicación cuenta con las siguientes implementaciones obligatorias y de bonificación:

- **🔐 Autenticación & Guards de Rutas:** Control de acceso estricto al Dashboard. Si el usuario no está autenticado, es redirigido automáticamente al formulario de Login.
- **👥 Control de Accesos por Roles (RBAC):** - `Manager`: Permisos totales para Visualizar, Crear, Editar y Eliminar proyectos.
  - `Collaborator`: Permisos restrictivos de Solo Lectura (visualización de registros).
- **⚙️ Efecto Loader Integrado:** Spinner animado de Tailwind CSS que notifica visualmente al usuario mientras se sincronizan los datos asíncronos con la API.
- **🔍 Buscador en Tiempo Real:** Filtro predictivo en memoria frontend que busca coincidencias por nombre o descripción a medida que el usuario escribe.
- **🏷️ Filtros Avanzados por Estado:** Selector desplegable para segmentar instantáneamente los proyectos según su estado (`All`, `In Progress`, `Completed`).
- **📄 Paginación Dinámica Frontend:** Segmentación de registros de 5 en 5 para optimizar el rendimiento del DOM y ofrecer una navegación limpia.
- **✨ Confirmación Estilizada In-Line:** Reemplazo de las alertas nativas del navegador (`confirm()`) por un banner rojo integrado en la propia fila de la tabla al intentar eliminar.
- **🛠️ Validaciones Avanzadas (Regex):** Capa de seguridad en los formularios que impide la inyección de código mediante Expresiones Regulares, obligando a usar caracteres alfanuméricos y validando reglas de negocio (mínimo de palabras/caracteres).
- **🌓 Dark Mode con Persistencia:** Interruptor global en la Navbar que conmuta el aspecto de la aplicación utilizando la estrategia de clases de Tailwind, almacenando la preferencia en el `localStorage`.
- **🚨 Toasts (Notificaciones Flotantes):** Sistema de alertas no bloqueantes que emergen en la esquina inferior derecha para confirmar éxitos o advertir errores.
- **🚪 Logout Inmortal:** Mecanismo de desconexión blindado a nivel de ventana (`window.onclick`) que limpia las sesiones del navegador y fuerza un reinicio limpio de la SPA.

---

## 👥 Credenciales de Prueba

Para evaluar los diferentes niveles de acceso y permisos del sistema, utilice las siguientes cuentas preconfiguradas:

### 1. Perfil Administrador (Permisos CRUD Totales)
- **Correo:** `manager@test.com`
- **Contraseña:** `123456`
- **Rol:** `manager`

### 2. Perfil Colaborador (Modo Solo Lectura)
- **Correo:** `user@test.com`
- **Contraseña:** `123456`
- **Rol:** `collaborator`

---

## 📂 Estructura del Proyecto (Directorio Modular)

El proyecto sigue una arquitectura desacoplada y limpia, separando la lógica de negocio de la interfaz gráfica:

```text
├── index.html                  # Punto de entrada único de la aplicación (SPA)
├── package.json                # Dependencias y scripts del proyecto
├── tailwind.config.js          # Configuración del motor de Tailwind CSS
└── src
    ├── main.js                 # Inicializador global y oyente del DOM Content Loaded
    ├── router
    │   └── router.js           # Enrutador centralizado y controladores de eventos
    ├── services
    │   ├── auth.js             # Peticiones HTTP de login y validación de usuarios
    │   └── entity.js           # Peticiones HTTP del CRUD de proyectos (GET, POST, PUT, DELETE)
    ├── utils
    │   ├── guards.js           # Validadores de sesión activa y verificación de roles
    │   ├── storage.js          # Manipulación segura del LocalStorage / SessionStorage
    │   └── toasts.js           # Utilidad de renderizado para las alertas flotantes
    └── views
        ├── dashboard.js        # Cascarón estructural (Navbar, Sidebar y contenedor asíncrono)
        ├── entity.js           # Estructura base de la tabla, filtros e indicadores
        └── login.js            # Interfaz del formulario de acceso

