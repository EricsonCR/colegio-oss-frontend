import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

interface MenuItem {
  label: string;
  icon: string;
  roles: string[];
  ruta?: string;
}
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  colapsado = signal(false);

  menuItems: MenuItem[] = [
    { label: 'Inicio', icon: 'home', roles: ['ADMIN', 'DOCENTE', 'ESTUDIANTE', 'APODERADO', 'ADMINISTRATIVO'], ruta: '/dashboard' },
    { label: 'Usuarios', icon: 'users', roles: ['ADMIN'], ruta: '/usuarios' },
    { label: 'Roles y permisos', icon: 'shield', roles: ['ADMIN'], ruta: '/roles' },
    { label: 'Estudiantes', icon: 'users', roles: ['ADMIN', 'ADMINISTRATIVO'], ruta: '/estudiantes' },
    { label: 'Matrícula', icon: 'book', roles: ['ADMIN', 'ADMINISTRATIVO'], ruta: '/matriculas' },
    { label: 'Notas', icon: 'clipboard', roles: ['DOCENTE', 'ESTUDIANTE', 'APODERADO'], ruta: '/notas' },
    { label: 'Asistencia', icon: 'calendar', roles: ['DOCENTE', 'ESTUDIANTE', 'APODERADO'] },
    { label: 'Académico', icon: 'book', roles: ['ADMIN'], ruta: '/academico/cursos' },
  ];

  constructor(private authService: AuthService, private router: Router) { }

  get rol(): string {
    return this.authService.getRolGuardado() ?? '';
  }

  get nombre(): string {
    return this.authService.getNombreGuardado() ?? '';
  }

  get menuVisible(): MenuItem[] {
    return this.menuItems.filter(item => item.roles.includes(this.rol));
  }

  toggleSidebar(): void {
    this.colapsado.set(!this.colapsado());
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  menuMovilAbierto = signal(false);

  toggleMenuMovil(): void {
    this.menuMovilAbierto.set(!this.menuMovilAbierto());
  }

  cerrarMenuMovil(): void {
    this.menuMovilAbierto.set(false);
  }
}