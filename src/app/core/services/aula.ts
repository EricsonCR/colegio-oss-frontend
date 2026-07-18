import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Aula, AulaRequest } from '../interfaces/academico';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class AulaService {

  private baseUrl = `${environment.apiUrl}/aulas`;

  constructor(private http: HttpClient) { }

  listar(incluirInactivos = false): Observable<ControllerResponse<Aula[]>> {
    const params = new HttpParams().set('incluirInactivos', incluirInactivos);
    return this.http.get<ControllerResponse<Aula[]>>(this.baseUrl, { params });
  }

  crear(request: AulaRequest): Observable<ControllerResponse<Aula>> {
    return this.http.post<ControllerResponse<Aula>>(this.baseUrl, request);
  }

  actualizar(id: number, request: AulaRequest): Observable<ControllerResponse<Aula>> {
    return this.http.put<ControllerResponse<Aula>>(`${this.baseUrl}/${id}`, request);
  }

  activar(id: number): Observable<ControllerResponse<Aula>> {
    return this.http.patch<ControllerResponse<Aula>>(`${this.baseUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<ControllerResponse<Aula>> {
    return this.http.patch<ControllerResponse<Aula>>(`${this.baseUrl}/${id}/desactivar`, {});
  }
}