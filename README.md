# Colegio OSS - Frontend

Frontend en Angular para el sistema de gestión del colegio. Cubre HU-01 a HU-07 completas, más el módulo de administración académica que da soporte a Notas y Asistencia.

## Stack tecnológico

- **Angular 21** (standalone components)
- **Signals** (`signal`, `computed`)
- **CSS puro**, tipografía `Source Serif 4` + `Inter`

## Cómo levantar el proyecto

```bash
npm install
ng serve -o
```

## Arquitectura de software

Este frontend es una **Single Page Application (SPA)** que consume la API REST del [backend](../ColegioOSSBackend01) por HTTP/JSON — no comparte código ni base de datos con él, están completamente desacoplados.

**Componentes standalone**: sin `NgModules`, cada componente declara directamente qué necesita (`imports: [...]`), lo que hace más simple entender las dependencias de cada pantalla con solo abrir su archivo.

**Estado con Signals**: en vez del enfoque tradicional con `Observable`/`BehaviorSubject` para estado local, se usa `signal()` y `computed()` — más simple de leer, sin necesitar gestionar manualmente suscripciones para evitar memory leaks.

**Autenticación**: un interceptor HTTP (`authInterceptor`) agrega el JWT a cada petición saliente automáticamente; un guard (`authGuard`) protege las rutas privadas antes de que Angular llegue a renderizar cualquier componente. El rol de la persona (que llega en la respuesta del login) determina qué ve en el sidebar — no hay lógica de permisos duplicada en el frontend más allá de mostrar/ocultar opciones de menú, la autorización real siempre la valida el backend.

**Rutas anidadas como layout**: `Dashboard` es el contenedor fijo (sidebar + topbar) con un `<router-outlet>` interno; todas las pantallas privadas son rutas hijas que se renderizan ahí dentro, sin recargar el layout en cada navegación.

**Componentización por reutilización real**: en vez de una tabla/modal por pantalla, existen 3 componentes genéricos (`data-table`, `form-modal`, `select-modal`) configurados por `@Input()`, usados en más de 10 pantallas distintas sin duplicar lógica de búsqueda, paginación u orden.

## Todas las Historias de Usuario del proyecto

Aunque este frontend solo implementa hasta ahora HU-01 a HU-07 (más soporte académico), aquí el panorama completo de las 12 HU para dar contexto:

### Módulo: Autenticación y accesos
| HU | Descripción | Estado en este frontend |
|---|---|---|
| HU-01 | Iniciar sesión con usuario y contraseña | ✅ Completa |
| HU-02 | Recuperar contraseña en caso de olvido | ✅ Completa |
| HU-03 | Gestionar roles y permisos de los usuarios | ✅ Completa |

### Módulo: Matrícula
| HU | Descripción | Estado en este frontend |
|---|---|---|
| HU-04 | Registrar la matrícula de un nuevo estudiante | ✅ Completa |
| HU-05 | Registrar los datos del apoderado del estudiante | ✅ Completa |
| HU-06 | Consultar y editar la información de matrícula | ✅ Completa |

### Módulo: Notas
| HU | Descripción | Estado en este frontend |
|---|---|---|
| HU-07 | Registrar notas de estudiantes por curso y periodo | ✅ Completa |
| HU-08 | Calcular automáticamente el promedio del estudiante | ⏳ Pendiente |
| HU-09 | Consultar notas como padre de familia | ⏳ Pendiente |

### Módulo: Asistencia
| HU | Descripción | Estado en este frontend |
|---|---|---|
| HU-10 | Registrar asistencia diaria de los estudiantes | 🔶 En construcción |
| HU-11 | Generar reportes de inasistencias | ⏳ Pendiente |
| HU-12 | Consultar asistencia como padre de familia | ⏳ Pendiente |

## Rutas de la aplicación

### Públicas (sin sesión)
| Ruta | Componente | Qué es |
|---|---|---|
| `/login` | `LoginComponent` | Inicio de sesión (único, sin selector de rol) |
| `/registro` | `RegistroComponent` | Registro (ESTUDIANTE, DOCENTE o APODERADO) |
| `/olvide-password` | `OlvidePasswordComponent` | Solicitar recuperación de contraseña |
| `/restablecer-password` | `RestablecerPasswordComponent` | Restablecer con el token recibido por correo |

### Privadas (requieren sesión — hijas de `Dashboard`, ver más abajo)
| Ruta | Componente | Módulo |
|---|---|---|
| `/dashboard` | `InicioComponent` | Pantalla de bienvenida |
| `/usuarios` | `UsuariosComponent` | Gestión de usuarios (HU-03) |
| `/roles` | `RolesComponent` | Roles, con sub-navegación a Permisos |
| `/permisos` | `PermisosComponent` | Permisos, con sub-navegación a Roles |
| `/estudiantes` | `EstudiantesComponent` | Estudiantes, con sub-navegación a Apoderados |
| `/apoderados` | `ApoderadosComponent` | Apoderados, con sub-navegación a Estudiantes |
| `/matriculas` | `MatriculasComponent` | Consultar/editar matrículas (HU-06) |
| `/matricular` | `MatricularComponent` | Flujo guiado de matrícula (HU-04) |
| `/academico/cursos` | `CursosComponent` | Catálogo de cursos, con sub-navegación a Aulas |
| `/academico/aulas` | `AulasComponent` | Aulas, con gestión de cursos/docente/evaluaciones integrada |
| `/notas` | `MisCursosComponent` | Cursos asignados al docente logueado |
| `/notas/componentes/:aulaCursoId` | `ComponentesEvaluacionComponent` | Componentes de evaluación de un curso |
| `/notas/consolidado/:cursoEvaluacionId` | `ConsolidadoNotasComponent` | Ver/registrar notas de todos los matriculados |

Todas las rutas privadas están protegidas por `authGuard` a nivel del padre (`Dashboard`) — ninguna ruta hija necesita declarar el guard por separado.

## La idea del Dashboard (layout, no una pantalla más)

`DashboardComponent` **no es** "la pantalla de inicio" — es el **contenedor fijo** de toda la experiencia autenticada: el sidebar (con el menú filtrado según el rol de quien inició sesión) y la topbar (nombre + rol del usuario) viven ahí, permanentes, mientras que el contenido central cambia según la ruta activa a través de un `<router-outlet>` interno.

Esto se logra con **rutas anidadas**: en `app.routes.ts`, `DashboardComponent` es el componente de una ruta padre vacía (`path: ''`) que agrupa todas las pantallas privadas como `children`. Angular mantiene el layout montado una sola vez y solo reemplaza lo que hay dentro del `<router-outlet>` al navegar — así el sidebar nunca "parpadea" ni se vuelve a renderizar entre pantalla y pantalla.

El propio "Inicio" (`/dashboard`, con `InicioComponent`) es, en realidad, solo otra ruta hija más — un placeholder de bienvenida, sin lógica propia, que ocupa ese espacio central cuando no hay nada más específico que mostrar.

## Estructura del proyecto

```
src/app/
├── core/
│   ├── guards/, interceptors/
│   ├── interfaces/       → auth, usuario, rol, estudiante, matricula, notas, academico
│   └── services/         → un service por dominio (13+): Auth, Usuario, Rol, Permiso,
│                            Estudiante, Apoderado, Matricular, Matricula, Curso, Aula,
│                            AulaCurso, DocenteCurso, CursoEvaluacion, Evaluacion, Nota
├── features/
│   ├── auth/, dashboard/, usuarios/, roles-permisos/, estudiantes-apoderados/, matricula/
│   ├── academico/        → cursos, aulas (con gestión de asignación de cursos, docentes
│   │                        y componentes de evaluación, todo integrado en Aulas)
│   └── notas/            → mis-cursos, componentes-evaluacion, consolidado-notas
└── shared/
    ├── components/       → data-table, form-modal, select-modal
    └── interfaces/
```

## Funcionalidades por etapa

| Etapa | HU | Contenido | Estado |
|---|---|---|---|
| 1-7 | HU-01 a HU-06 | Base técnica, Auth, Usuarios, Roles/Permisos, Estudiantes/Apoderados, Matrícula | ✅ |
| 8 | Soporte para HU-07 | Módulo académico: Cursos, Aulas, asignación de cursos a aula, asignación de docente, componentes de evaluación (con edición de porcentaje) | ✅ |
| 9 | HU-07 | Notas: Mis cursos → Componentes de evaluación → Consolidado (ver y registrar/corregir notas de todos los matriculados) | ✅ |
| 10 | HU-10 | Asistencia: registro diario | 🔶 En construcción |

## El módulo académico — cómo se usa (flujo del admin)

Todo vive integrado dentro de la pantalla **Aulas** (`/academico/aulas`), con sub-navegación hacia **Cursos** (`/academico/cursos`):

1. Crear un `Curso` en el catálogo (ej. "Matemática")
2. Crear un `Aula` (ej. "Primaria, 1er grado, sección A, 2026")
3. Desde la tabla de Aulas → acción **"Gestionar cursos"** → asignar el curso a esa aula (con horas semanales)
4. Desde ese mismo modal → acción **"Configurar"** sobre el curso asignado → se abre un segundo modal con 2 secciones:
   - **Docente asignado**: seleccionar de la lista de usuarios con rol `DOCENTE`
   - **Componentes de evaluación**: crear/editar (bimestre, tipo, nombre, porcentaje) — valida en el backend que la suma no supere 100%

## El flujo del docente (HU-07 — Notas)

1. Login → sidebar → **"Notas"**
2. **Mis cursos**: tarjetas con los cursos-aula donde está asignado (usa el usuario autenticado, sin pasar IDs manualmente)
3. Entra a un curso → **Componentes de evaluación**: lista de PC01, Examen, etc. con su porcentaje visible
4. Entra a un componente → **Consolidado de notas**: tabla con TODOS los estudiantes matriculados en esa aula, cada uno con su nota actual (o campo vacío si aún no la tiene) — resaltados visualmente los pendientes
5. Escribe/corrige la nota, clic en Guardar/Actualizar → se guarda sin duplicar

## Componentes reutilizables

Mismos 3 de siempre — `app-data-table`, `app-form-modal`, `app-select-modal` — reutilizados en todas las pantallas nuevas del módulo académico y de notas, sin necesitar ampliarlos.

## Decisiones de diseño relevantes (acumulado)

- Matricular pide un solo apoderado (el que acompaña el trámite), no una lista.
- Roles/Permisos, Estudiantes/Apoderados, Cursos/Aulas comparten pantalla con sub-navegación (pestañas), mismo patrón en los 3 pares.
- El "consolidado" (notas y, próximamente, asistencia) es la pieza central de UX: en vez de pedirle al docente que sepa IDs de memoria, se le muestra siempre la lista completa de sus estudiantes, marcando visualmente a quién le falta algo.
- `localStorage` para sesión — válido en este proyecto real (a diferencia de artifacts de chat).

## Pendiente

- Frontend de Asistencia (HU-10) — backend ya completo, falta: pantalla para crear una `Clase` y el consolidado de asistencia (copia del patrón de notas, cambiando nota numérica por selector de estado)
- HU-08 (cálculo de promedio), HU-09, HU-11, HU-12 — no iniciados
- Pantalla de "Ajustes de cuenta"
- Pantalla para que un admin cree usuarios de staff (el endpoint backend ya existe)
- Despliegue en producción

## Advertencias conocidas del compilador

`NG8107` (optional chaining innecesario) puede aparecer en plantillas donde el tipo garantiza no-null en ese punto del flujo — no bloquea el build, se puede ignorar o simplificar quitando el `?.` señalado si no genera un error de tipos al hacerlo (revisar antes, algunos son necesarios pese a la advertencia).