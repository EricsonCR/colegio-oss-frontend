import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Apoderado, ApoderadoRequest } from '../interfaces/estudiante';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class ApoderadoService {

  private baseUrl = `${environment.apiUrl}/apoderados`;

  constructor(private http: HttpClient) { }

  listar(incluirInactivos = false): Observable<ControllerResponse<Apoderado[]>> {
    const params = new HttpParams().set('incluirInactivos', incluirInactivos);
    return this.http.get<ControllerResponse<Apoderado[]>>(this.baseUrl, { params });
  }

  buscarPorDocumento(numeroDocumento: string): Observable<ControllerResponse<Apoderado>> {
    const params = new HttpParams().set('numeroDocumento', numeroDocumento);
    return this.http.get<ControllerResponse<Apoderado>>(`${this.baseUrl}/buscar`, { params });
  }

  crear(request: ApoderadoRequest): Observable<ControllerResponse<Apoderado>> {
    return this.http.post<ControllerResponse<Apoderado>>(this.baseUrl, request);
  }

  actualizar(id: number, request: ApoderadoRequest): Observable<ControllerResponse<Apoderado>> {
    return this.http.put<ControllerResponse<Apoderado>>(`${this.baseUrl}/${id}`, request);
  }

  activar(id: number): Observable<ControllerResponse<Apoderado>> {
    return this.http.patch<ControllerResponse<Apoderado>>(`${this.baseUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<ControllerResponse<Apoderado>> {
    return this.http.patch<ControllerResponse<Apoderado>>(`${this.baseUrl}/${id}/desactivar`, {});
  }
}