import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { RolSolicitado, TipoDocumento } from '../../../core/interfaces/auth';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {

  email = '';
  password = '';
  repetirPassword = '';
  nombreCompleto = '';
  rolSolicitado: RolSolicitado | '' = '';
  tipoDocumento: TipoDocumento = 'DNI';
  numeroDocumento = '';

  mostrarPassword = signal(false);
  mostrarRepetirPassword = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal<string | null>(null);
  cargando = signal(false);

  constructor(private authService: AuthService, private router: Router) { }

  toggleMostrarPassword(): void {
    this.mostrarPassword.set(!this.mostrarPassword());
  }

  toggleMostrarRepetirPassword(): void {
    this.mostrarRepetirPassword.set(!this.mostrarRepetirPassword());
  }

  onRegistrar(): void {
    this.error.set(null);
    this.mensajeExito.set(null);

    if (!this.rolSolicitado) {
      this.error.set('Selecciona un rol');
      return;
    }

    if (this.password !== this.repetirPassword) {
      this.error.set('Las contraseñas no coinciden');
      return;
    }

    this.cargando.set(true);

    this.authService.register({
      username: this.email,
      email: this.email,
      password: this.password,
      nombreCompleto: this.nombreCompleto,
      rolSolicitado: this.rolSolicitado,
      tipoDocumento: this.tipoDocumento,
      numeroDocumento: this.numeroDocumento
    }).subscribe({
      next: (response) => {
        this.cargando.set(false);
        this.mensajeExito.set(response.message);
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(err.error?.message || 'Error al conectar con el servidor');
      }
    });
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }
}