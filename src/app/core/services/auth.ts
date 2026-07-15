import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, AuthResponse, ControllerResponse, RegisterRequest, ResetPasswordRequest, ForgotPasswordRequest } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private tokenKey = 'colegio_token';
  private rolActual = signal<string | null>(null);

  constructor(private http: HttpClient) {
    this.rolActual.set(this.getRolGuardado());
  }

  login(request: LoginRequest): Observable<ControllerResponse<AuthResponse>> {
    return this.http.post<ControllerResponse<AuthResponse>>(
      `${environment.apiUrl}/auth/login`,
      request
    ).pipe(
      tap(response => {
        if (response.success) {
          this.guardarSesion(response.data);
        }
      })
    );
  }

  register(request: RegisterRequest): Observable<ControllerResponse<null>> {
    return this.http.post<ControllerResponse<null>>(
      `${environment.apiUrl}/auth/register`,
      request
    );
  }

  forgotPassword(request: ForgotPasswordRequest): Observable<ControllerResponse<null>> {
    return this.http.post<ControllerResponse<null>>(
      `${environment.apiUrl}/auth/forgot-password`,
      request
    );
  }

  resetPassword(request: ResetPasswordRequest): Observable<ControllerResponse<null>> {
    return this.http.post<ControllerResponse<null>>(
      `${environment.apiUrl}/auth/reset-password`,
      request
    );
  }

  private guardarSesion(data: AuthResponse): void {
    localStorage.setItem(this.tokenKey, data.token);
    localStorage.setItem('colegio_refresh_token', data.refreshToken);
    localStorage.setItem('colegio_rol', data.rol);
    localStorage.setItem('colegio_nombre', data.nombreCompleto);
    this.rolActual.set(data.rol);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getRolGuardado(): string | null {
    return localStorage.getItem('colegio_rol');
  }

  getNombreGuardado(): string | null {
    return localStorage.getItem('colegio_nombre');
  }

  getRolActual() {
    return this.rolActual.asReadonly();
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem('colegio_refresh_token');
    localStorage.removeItem('colegio_rol');
    localStorage.removeItem('colegio_nombre');
    this.rolActual.set(null);
  }
}