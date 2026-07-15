import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-olvide-password',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './olvide-password.html',
  styleUrl: './olvide-password.css'
})
export class OlvidePassword {

  email = '';
  error = signal<string | null>(null);
  mensajeExito = signal<string | null>(null);
  cargando = signal(false);

  constructor(private authService: AuthService) { }

  onEnviar(): void {
    this.error.set(null);
    this.mensajeExito.set(null);
    this.cargando.set(true);

    this.authService.forgotPassword({ email: this.email }).subscribe({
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
}