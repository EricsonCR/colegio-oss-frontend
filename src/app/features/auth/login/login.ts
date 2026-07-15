import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username = '';
  password = '';
  mostrarPassword = signal(false);
  error = signal<string | null>(null);
  cargando = signal(false);

  constructor(private authService: AuthService, private router: Router) { }

  toggleMostrarPassword(): void {
    this.mostrarPassword.set(!this.mostrarPassword());
  }

  onLogin(): void {
    this.error.set(null);
    this.cargando.set(true);

    this.authService.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(err.error?.message || 'Error al conectar con el servidor');
      }
    });
  }
}