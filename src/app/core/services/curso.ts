import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Curso, CursoRequest } from '../interfaces/academico';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class CursoService {

  private baseUrl = `${environment.apiUrl}/cursos`;

  constructor(private http: HttpClient) { }

  listar(incluirInactivos = false): Observable<ControllerResponse<Curso[]>> {
    const params = new HttpParams().set('incluirInactivos', incluirInactivos);
    return this.http.get<ControllerResponse<Curso[]>>(this.baseUrl, { params });
  }

  crear(request: CursoRequest): Observable<ControllerResponse<Curso>> {
    return this.http.post<ControllerResponse<Curso>>(this.baseUrl, request);
  }

  actualizar(id: number, request: CursoRequest): Observable<ControllerResponse<Curso>> {
    return this.http.put<ControllerResponse<Curso>>(`${this.baseUrl}/${id}`, request);
  }

  activar(id: number): Observable<ControllerResponse<Curso>> {
    return this.http.patch<ControllerResponse<Curso>>(`${this.baseUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<ControllerResponse<Curso>> {
    return this.http.patch<ControllerResponse<Curso>>(`${this.baseUrl}/${id}/desactivar`, {});
  }
}