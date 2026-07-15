import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-restablecer-password',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './restablecer-password.html',
  styleUrl: './restablecer-password.css'
})
export class RestablecerPassword implements OnInit {

  token = '';
  nuevaPassword = '';
  repetirPassword = '';

  mostrarPassword = signal(false);
  mostrarRepetirPassword = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal<string | null>(null);
  cargando = signal(false);
  tokenPresente = signal(true);

  constructor(
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    const tokenDeUrl = this.route.snapshot.queryParamMap.get('token');
    if (tokenDeUrl) {
      this.token = tokenDeUrl;
    } else {
      this.tokenPresente.set(false);
    }
  }

  toggleMostrarPassword(): void {
    this.mostrarPassword.set(!this.mostrarPassword());
  }

  toggleMostrarRepetirPassword(): void {
    this.mostrarRepetirPassword.set(!this.mostrarRepetirPassword());
  }

  onRestablecer(): void {
    this.error.set(null);
    this.mensajeExito.set(null);

    if (this.nuevaPassword !== this.repetirPassword) {
      this.error.set('Las contraseñas no coinciden');
      return;
    }

    this.cargando.set(true);

    this.authService.resetPassword({
      token: this.token,
      nuevaPassword: this.nuevaPassword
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