# Colegio OSS - Frontend

Frontend en Angular para el sistema de gestión del colegio. Cubre completamente las Historias de Usuario HU-01 a HU-06 (Autenticación, Roles y Permisos, y Matrícula), consumiendo la API del [backend](../ColegioOSSBackend01).

## Stack tecnológico

- **Angular 21** (standalone components, sin NgModules)
- **Signals** (`signal`, `computed`) para manejo de estado reactivo
- **CSS puro** (sin frameworks de estilos)
- Fuentes: `Source Serif 4` (títulos) + `Inter` (interfaz), vía Google Fonts

## Requisitos previos

- **Node.js** (versión compatible con Angular 21)
- **Angular CLI 21**: `npm install -g @angular/cli@21`
- El [backend](../ColegioOSSBackend01) corriendo en `http://localhost:8080` (o ajustar `environment.ts`)

## Cómo levantar el proyecto

```bash
npm install
ng serve -o
```

Se abre automáticamente en `http://localhost:4200`.

## Configuración del entorno

Archivos en `src/environments/`:

- `environment.development.ts` — usado en desarrollo (`ng serve`)
- `environment.ts` — usado en producción (`ng build`)

Ambos contienen:
```typescript
export const environment = {
  apiUrl: 'http://localhost:8080/api'
};
```

Al desplegar a producción, cambia `apiUrl` en `environment.ts` por la URL real del backend (ej. Railway).

## Estructura del proyecto

```
src/app/
├── core/
│   ├── guards/          → auth.guard.ts (protege rutas privadas)
│   ├── interceptors/    → auth.interceptor.ts (agrega el JWT a cada request)
│   ├── interfaces/      → tipos TypeScript (auth, usuario, rol, estudiante, matricula)
│   └── services/        → un service por dominio (Auth, Usuario, Rol, Permiso,
│                           Estudiante, Apoderado, Matricular, Matricula)
├── features/
│   ├── auth/             → login, registro, olvide-password, restablecer-password
│   ├── dashboard/        → dashboard (layout con sidebar) + inicio (bienvenida)
│   ├── usuarios/         → gestión de usuarios (HU-03)
│   ├── roles-permisos/   → roles, permisos (HU-03)
│   ├── estudiantes-apoderados/ → estudiantes, apoderados (HU-04, HU-05)
│   └── matricula/        → matricular (HU-04), matriculas (HU-06)
└── shared/
    ├── components/       → data-table, form-modal, select-modal (reutilizables)
    └── interfaces/       → tipos de los componentes compartidos
```

## Roles y accesos

El login es único (sin selector de tipo de usuario) — el backend determina el rol real de la cuenta. El sidebar muestra solo las opciones de menú permitidas según el rol devuelto:

| Rol | Accesos |
|---|---|
| `ADMIN` | Todo: Usuarios, Roles y Permisos, Matrícula, Estudiantes |
| `ADMINISTRATIVO` | Matrícula, Estudiantes |
| `DOCENTE` | Estudiantes (Notas y Asistencia, cuando existan) |
| `ESTUDIANTE` / `APODERADO` | Notas y Asistencia (cuando existan) |

## Funcionalidades por etapa

| Etapa | HU | Contenido | Estado |
|---|---|---|---|
| 1 | — | Base técnica: routing, interceptor JWT, guard, dashboard con sidebar colapsable y responsive | ✅ |
| 2 | HU-01, HU-02 | Login, registro (con selector de rol y documento), recuperar/restablecer contraseña | ✅ |
| — | — | Componente de tabla reutilizable: búsqueda, orden, paginación, badges de estado, menú de acciones, columnas responsive por prioridad | ✅ |
| 3 | HU-03 | Gestión de usuarios: listar con filtros, aprobar pendientes, cambiar rol, activar/desactivar/bloquear | ✅ |
| 4 | HU-03 | CRUD de Roles y Permisos, asignación de permisos a roles (con buscador y grid) | ✅ |
| 5 | HU-04, HU-05 | CRUD de Estudiantes y Apoderados, gestión de la relación entre ambos (agregar/quitar, marcar principal) | ✅ |
| 6 | HU-04 | Matricular: flujo guiado de 3 pasos (estudiante, apoderado, datos académicos) con búsqueda/creación en línea | ✅ |
| 7 | HU-06 | Consultar y editar matrículas: filtros, ver detalle, editar, retirar, trasladar | ✅ |

## Componentes reutilizables

### `app-data-table`
Tabla genérica usada en todas las pantallas de listado (Usuarios, Roles, Permisos, Estudiantes, Apoderados, Matrículas). Recibe columnas, datos y acciones configurables por `@Input()` signal (`input()`), y emite un evento único `(action)` con el id de la acción y la fila.

```html
<app-data-table
  [columns]="columnas"
  [data]="items()"
  [actions]="acciones"
  [loading]="cargando()"
  (action)="onAccion($event)">
</app-data-table>
```

Soporta columnas tipo `text`, `badge` (con colores configurables por valor) y `date`. Las acciones se muestran en un modal centrado (no un dropdown flotante, por temas de scroll dentro de la tabla). Columnas con `prioridad: 2 | 3` se ocultan progresivamente en pantallas chicas.

### `app-form-modal`
Modal de formulario genérico para crear/editar registros simples (Permiso, Rol, Estudiante, Apoderado). Los campos se configuran por `@Input()`, soporta `text`, `textarea` y `select`.

### `app-select-modal`
Modal simple de selección única (usado para aprobar usuarios / cambiar rol).

## Decisiones de diseño relevantes

- **Matricular pide un solo apoderado** (el que acompaña el trámite), no una lista — si el estudiante necesita más apoderados, se gestionan después desde la pantalla de Estudiantes. Simplifica el flujo sin perder funcionalidad, ya que el backend igual acepta un array de un solo elemento.
- **Roles y Permisos, Estudiantes y Apoderados** comparten pantalla con sub-navegación (pestañas), no rutas totalmente independientes sin relación visual — mismo patrón en ambos pares.
- **El campo de parentesco se autocompleta y bloquea** si el apoderado ya tenía una relación previa con el estudiante que se está matriculando (evita pisar un dato ya definido).
- **`localStorage`** se usa para guardar el token, refresh token, rol y nombre del usuario — no hay problema de uso aquí porque este es un proyecto real (a diferencia de artifacts de chat, donde `localStorage` está prohibido).

## Pendiente

- Notas y Asistencia (HU-07 a HU-12) — depende de que el backend defina las entidades académicas (Aula, Curso, etc.)
- Pantalla de "Ajustes de cuenta" (el ítem ya existe en el sidebar, sin funcionalidad todavía)
- No hay pantalla para que un admin cree un usuario directamente (el backend tampoco lo soporta hoy — ver README del backend)
- Despliegue en producción (Vercel u otro) — pendiente de decidir

## Advertencias conocidas del compilador

Angular puede marcar advertencias `NG8107` (optional chaining innecesario) en plantillas donde el tipo ya garantiza que un valor no es `null` en ese punto del flujo (por ejemplo, dentro de un modal que solo se abre después de asignar el dato). No son errores, no bloquean el build; si aparecen, basta con quitar el `?.` redundante en la expresión señalada.