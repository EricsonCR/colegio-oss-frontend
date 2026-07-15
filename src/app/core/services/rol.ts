import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Rol, RolRequest, AsignarPermisosRequest } from '../interfaces/rol';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class RolService {

  private baseUrl = `${environment.apiUrl}/roles`;

  constructor(private http: HttpClient) { }

  listar(incluirInactivos = false): Observable<ControllerResponse<Rol[]>> {
    const params = new HttpParams().set('incluirInactivos', incluirInactivos);
    return this.http.get<ControllerResponse<Rol[]>>(this.baseUrl, { params });
  }

  obtenerPorId(id: number): Observable<ControllerResponse<Rol>> {
    return this.http.get<ControllerResponse<Rol>>(`${this.baseUrl}/${id}`);
  }

  crear(request: RolRequest): Observable<ControllerResponse<Rol>> {
    return this.http.post<ControllerResponse<Rol>>(this.baseUrl, request);
  }

  actualizar(id: number, request: RolRequest): Observable<ControllerResponse<Rol>> {
    return this.http.put<ControllerResponse<Rol>>(`${this.baseUrl}/${id}`, request);
  }

  activar(id: number): Observable<ControllerResponse<Rol>> {
    return this.http.patch<ControllerResponse<Rol>>(`${this.baseUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<ControllerResponse<Rol>> {
    return this.http.patch<ControllerResponse<Rol>>(`${this.baseUrl}/${id}/desactivar`, {});
  }

  asignarPermisos(id: number, request: AsignarPermisosRequest): Observable<ControllerResponse<Rol>> {
    return this.http.put<ControllerResponse<Rol>>(`${this.baseUrl}/${id}/permisos`, request);
  }
}