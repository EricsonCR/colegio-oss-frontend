import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { authGuard } from './core/guards/auth-guard';
import { Registro } from './features/auth/registro/registro';
import { RestablecerPassword } from './features/auth/restablecer-password/restablecer-password';
import { OlvidePassword } from './features/auth/olvide-password/olvide-password';
import { Usuarios } from './features/usuarios/usuarios/usuarios';
import { Inicio } from './features/dashboard/inicio/inicio';
import { Roles } from './features/roles-permisos/roles/roles';
import { Permisos } from './features/roles-permisos/permisos/permisos';
import { Apoderados } from './features/estudiantes-apoderados/apoderados/apoderados';
import { Estudiantes } from './features/estudiantes-apoderados/estudiantes/estudiantes';
import { Matricular } from './features/matricula/matricular/matricular';
import { Matriculas } from './features/matricula/matriculas/matriculas';
import { MisCursos } from './features/notas/mis-cursos/mis-cursos';
import { ComponentesEvaluacion } from './features/notas/componentes-evaluacion/componentes-evaluacion';
import { ConsolidadoNotas } from './features/notas/consolidado-notas/consolidado-notas';
import { Cursos } from './features/academico/cursos/cursos';
import { Aulas } from './features/academico/aulas/aulas';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'login', component: Login },
    { path: 'registro', component: Registro },
    { path: 'olvide-password', component: OlvidePassword },
    { path: 'restablecer-password', component: RestablecerPassword },
    {
        path: '',
        component: Dashboard,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', component: Inicio },
            { path: 'usuarios', component: Usuarios },
            { path: 'roles', component: Roles },
            { path: 'permisos', component: Permisos },
            { path: 'apoderados', component: Apoderados },
            { path: 'estudiantes', component: Estudiantes },
            { path: 'matriculas', component: Matriculas },
            { path: 'matricular', component: Matricular },
            { path: 'notas', component: MisCursos },
            { path: 'notas/componentes/:aulaCursoId', component: ComponentesEvaluacion },
            { path: 'notas/consolidado/:cursoEvaluacionId', component: ConsolidadoNotas },
            { path: 'academico/cursos', component: Cursos },
            { path: 'academico/aulas', component: Aulas },
        ]
    },
    { path: '**', redirectTo: '/login' }
];