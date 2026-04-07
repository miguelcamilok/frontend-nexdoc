<div align="center">

<br/>

<h1>FRONTEND</h1>

### **NexDoc — Frontend**
*Interfaz de carga, seguimiento en tiempo real y visualización de resultados*


<br/>

![Vue](https://img.shields.io/badge/Vue.js-3.x-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-HTTP-5A29E4?style=flat-square&logo=axios&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Vanilla-1572B6?style=flat-square&logo=css3&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Status](https://img.shields.io/badge/Status-Production-success?style=flat-square)

<br/>

</div>

---

## Descripción General

El frontend es una **Single Page Application (SPA)** construida con [Vue 3](https://vuejs.org/) y empacada con [Vite](https://vitejs.dev/), diseñada para que analistas, abogados y archivistas puedan interactuar con el motor de procesamiento documental de manera fluida e intuitiva.

La aplicación expone un formulario de carga con soporte *drag-and-drop* para los archivos de Excel y el comprimido de expedientes, comunica el estado del proceso en tiempo real mediante un componente de progreso dinámico, y presenta los resultados en un dashboard que resume coincidencias, advertencias, carpetas huérfanas y el enlace de descarga del paquete procesado.

> **Principio de diseño:** la lógica de estado reside enteramente en `App.vue` como controlador central. Los componentes hijos son puramente presentacionales y reciben datos vía props, manteniendo un flujo de datos unidireccional claro y predecible.

---

## Arquitectura

```
frontend/
│
├── index.html                  # Plantilla base · Punto de montaje del div#app
├── package.json                # Dependencias, versiones y scripts de ejecución
├── vite.config.js              # Configuración de Vite: plugins, proxy al backend, resoluciones
│
├── public/                     # Assets estáticos servidos directamente (íconos, favicons)
│
└── src/                        # ── Código Fuente de la SPA ─────────────────────────────────────
    │
    ├── App.vue                 # Raíz y State Manager · Controla las 4 vistas de la app
    ├── main.js                 # Instanciación y montaje de la aplicación Vue
    ├── style.css               # Design tokens (variables CSS) · Reset global · Modo oscuro
    │
    ├── components/             # ── Componentes de UI ──────────────────────────────────────────
    │   ├── UploadForm.vue      # Panel drag-and-drop · Construcción del FormData · Validación
    │   ├── Progress.vue        # Feedback de estado "Procesando" con mensajes dinámicos
    │   └── Results.vue         # Dashboard de resultados: métricas, errores, descarga del ZIP
    │
    └── services/               # ── Capa de Comunicación ────────────────────────────────────────
        └── api.js              # Configuración de Axios · Dispatchers hacia la API FastAPI
```

---

## Stack Tecnológico

| Tecnología | Versión | Rol en el Sistema |
|---|---|---|
| **Vue.js 3** | 3.x | Framework reactivo · Composition API con `setup()` |
| **Vite** | 5.x | Toolchain de desarrollo y build · HMR instantáneo |
| **Axios** | Latest | Cliente HTTP · Envío de `FormData` · Manejo de errores del servidor |
| **Vanilla CSS3** | — | Design system con variables `--var` · Glassmorphism · Transiciones |
| **Node.js** | 18+ | Entorno de ejecución requerido para las herramientas de desarrollo |

---

## Flujo de Vistas

La aplicación gestiona cuatro estados de vista controlados desde `App.vue` mediante directivas `v-if`. La transición entre vistas es automática y responde al ciclo de vida de la solicitud al backend.

```
                ┌──────────────────────────────────────────────┐
                │           CARGA INICIAL DE LA APP            │
                │   Health check al backend (polling previo)   │
                └───────────────────┬──────────────────────────┘
                                    │
                    ┌───────────────▼───────────────┐
                    │          vista: "form"         │
                    │   UploadForm · Drag & Drop     │
                    │   Selección de archivos Excel  │
                    │   y comprimido de expedientes  │
                    └───────────────┬───────────────┘
                                    │ Usuario envía archivos
                    ┌───────────────▼───────────────┐
                    │        vista: "progress"       │
                    │   Progress · Spinner dinámico  │
                    │   Mensajes de estado en tiempo │
                    │   real mientras procesa el API │
                    └───────┬───────────────┬────────┘
                            │               │
            ┌───────────────▼──┐       ┌───▼────────────────┐
            │  vista: "results" │       │   vista: "error"   │
            │  Results Dashboard│       │  Mensaje de fallo  │
            │  Métricas · ZIP   │       │  con detalle del   │
            │  Advertencias     │       │  error recibido    │
            └───────────────────┘       └────────────────────┘
```

---

## Componentes Clave

### `App.vue` — Controlador de Estado

Raíz de la aplicación. Gestiona la variable de vista activa (`form | progress | results | error`) y ejecuta un *health check* al backend al montar, interpolando el estado de conexión en la variable `backendLabel` del encabezado. Coordina la comunicación entre `UploadForm` y `api.js`, distribuyendo la respuesta hacia `Results`.

### `UploadForm.vue` — Panel de Carga

Construye el payload `FormData` con los siguientes archivos requeridos:

| Campo | Tipo | Descripción |
|---|---|---|
| `base_excel` | `.xlsx` | Base Principal de participantes |
| `inventory_excel` | `.xlsx` | Plantilla de Inventario |
| `checklist_excel` | `.xlsx` / `.csv` | Plantilla de Checklist |
| `documents_zip` | `.zip` | Paquete comprimido de expedientes |

Incluye validación en el cliente por extensión de archivo y tamaño, con feedback visual inmediato ante errores de selección.

### `Progress.vue` — Estado del Proceso

Muestra un indicador de carga animado junto a mensajes dinámicos que comunican en qué etapa del pipeline se encuentra el backend. Diseñado para mantener al usuario informado durante procesos que pueden extenderse varios minutos con lotes grandes.

### `Results.vue` — Dashboard de Resultados

Ingiere la respuesta de la API y la desglosa en:

- **Métricas resumen:** total de coincidencias encontradas, expedientes procesados y omitidos.
- **Lista de advertencias/errores:** desglose por participante con descripción del problema detectado.
- **Carpetas huérfanas:** listado de directorios en el ZIP sin coincidencia en la Base Principal.
- **Botón de descarga:** enlace directo al `.zip` resultante generado por el backend.

---

## Instalación y Configuración

### Prerrequisitos

- **Node.js** versión 18 o superior
- `npm` incluido con Node.js
- El backend corriendo en `http://localhost:8000`

### 1 · Instalar dependencias

```bash
git clone https://github.com/miguelcamilok/frontend-nexdoc.git
cd frontend-nexdoc
npm install
```

### 2 · Servidor de desarrollo (con HMR)

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`. Asegúrate de que el backend esté corriendo en paralelo para la integración completa.

### 3 · Build de producción

```bash
npm run build
```

Genera una carpeta `dist/` con los assets minificados y ofuscados, lista para ser servida en cualquier servidor web estático.

| Servidor | Instrucción básica |
|---|---|
| **Nginx** | Apuntar `root` al directorio `dist/` con `try_files $uri /index.html` |
| **Apache** | Configurar `DocumentRoot` al `dist/` con un `.htaccess` para SPA routing |
| **Cloudflare Pages** | Push al repositorio conectado — deploy automático desde `dist/` |

---

## Variables de Entorno

Crea un archivo `.env` en la raíz del frontend para configurar la URL del backend:

```env
VITE_API_BASE_URL=http://localhost:8000
```

> En producción, reemplaza el valor por la URL del backend desplegado (ej. `https://tu-api.onrender.com`).

---

## Scripts Disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo con Hot Module Replacement |
| `npm run build` | Genera el bundle optimizado para producción en `/dist` |
| `npm run preview` | Sirve localmente el bundle de producción para revisión final |

---

## Equipo

<div align="center">

<br/>

Desarrollado por

<h1>VΞX</h1>

*Estudio de desarrollo de software*

<br/>

| | Desarrollador | GitHub |
|---|---|---|
| <img src="https://avatars.githubusercontent.com/miguelcamilok" width="36" height="36" style="border-radius:50%"/> | **Miguel Camilo** | [@miguelcamilok](https://github.com/miguelcamilok) |
| <img src="https://avatars.githubusercontent.com/u/178514191?v=4" width="36" height="36" style="border-radius:50%"/> | **Jeferson Martinez** | [@jefermar](https://github.com/jefermar) |

<br/>

---

<sub>© 2026 VΞX — NexDoc · nexdoc.org · Todos los derechos reservados</sub>

</div>