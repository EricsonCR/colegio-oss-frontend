import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario, AprobarUsuarioRequest, CambiarRolRequest, EstadoUsuario } from '../interfaces/usuario';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class UsuarioService {

  private baseUrl = `${environment.apiUrl}/usuarios`;

  constructor(private http: HttpClient) { }

  listar(estado?: EstadoUsuario | '', rolId?: number | null): Observable<ControllerResponse<Usuario[]>> {
    let params = new HttpParams();
    if (estado) params = params.set('estado', estado);
    if (rolId) params = params.set('rolId', rolId);

    return this.http.get<ControllerResponse<Usuario[]>>(this.baseUrl, { params });
  }

  aprobar(id: number, request: AprobarUsuarioRequest): Observable<ControllerResponse<Usuario>> {
    return this.http.patch<ControllerResponse<Usuario>>(`${this.baseUrl}/${id}/aprobar`, request);
  }

  cambiarRol(id: number, request: CambiarRolRequest): Observable<ControllerResponse<Usuario>> {
    return this.http.patch<ControllerResponse<Usuario>>(`${this.baseUrl}/${id}/cambiar-rol`, request);
  }

  activar(id: number): Observable<ControllerResponse<Usuario>> {
    return this.http.patch<ControllerResponse<Usuario>>(`${this.baseUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<ControllerResponse<Usuario>> {
    return this.http.patch<ControllerResponse<Usuario>>(`${this.baseUrl}/${id}/desactivar`, {});
  }

  bloquear(id: number): Observable<ControllerResponse<Usuario>> {
    return this.http.patch<ControllerResponse<Usuario>>(`${this.baseUrl}/${id}/bloquear`, {});
  }
}