import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Permiso, PermisoRequest } from '../interfaces/rol';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class PermisoService {

  private baseUrl = `${environment.apiUrl}/permisos`;

  constructor(private http: HttpClient) { }

  listar(incluirInactivos = false): Observable<ControllerResponse<Permiso[]>> {
    const params = new HttpParams().set('incluirInactivos', incluirInactivos);
    return this.http.get<ControllerResponse<Permiso[]>>(this.baseUrl, { params });
  }

  crear(request: PermisoRequest): Observable<ControllerResponse<Permiso>> {
    return this.http.post<ControllerResponse<Permiso>>(this.baseUrl, request);
  }

  actualizar(id: number, request: PermisoRequest): Observable<ControllerResponse<Permiso>> {
    return this.http.put<ControllerResponse<Permiso>>(`${this.baseUrl}/${id}`, request);
  }

  activar(id: number): Observable<ControllerResponse<Permiso>> {
    return this.http.patch<ControllerResponse<Permiso>>(`${this.baseUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<ControllerResponse<Permiso>> {
    return this.http.patch<ControllerResponse<Permiso>>(`${this.baseUrl}/${id}/desactivar`, {});
  }
}