import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Estudiante, EstudianteRequest, ApoderadoAsignado, AsignarApoderadoRequest } from '../interfaces/estudiante';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class EstudianteService {

  private baseUrl = `${environment.apiUrl}/estudiantes`;

  constructor(private http: HttpClient) { }

  listar(incluirInactivos = false): Observable<ControllerResponse<Estudiante[]>> {
    const params = new HttpParams().set('incluirInactivos', incluirInactivos);
    return this.http.get<ControllerResponse<Estudiante[]>>(this.baseUrl, { params });
  }

  buscarPorDocumento(numeroDocumento: string): Observable<ControllerResponse<Estudiante>> {
    const params = new HttpParams().set('numeroDocumento', numeroDocumento);
    return this.http.get<ControllerResponse<Estudiante>>(`${this.baseUrl}/buscar`, { params });
  }

  obtenerPorId(id: number): Observable<ControllerResponse<Estudiante>> {
    return this.http.get<ControllerResponse<Estudiante>>(`${this.baseUrl}/${id}`);
  }

  crear(request: EstudianteRequest): Observable<ControllerResponse<Estudiante>> {
    return this.http.post<ControllerResponse<Estudiante>>(this.baseUrl, request);
  }

  actualizar(id: number, request: EstudianteRequest): Observable<ControllerResponse<Estudiante>> {
    return this.http.put<ControllerResponse<Estudiante>>(`${this.baseUrl}/${id}`, request);
  }

  activar(id: number): Observable<ControllerResponse<Estudiante>> {
    return this.http.patch<ControllerResponse<Estudiante>>(`${this.baseUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<ControllerResponse<Estudiante>> {
    return this.http.patch<ControllerResponse<Estudiante>>(`${this.baseUrl}/${id}/desactivar`, {});
  }

  listarApoderados(estudianteId: number): Observable<ControllerResponse<ApoderadoAsignado[]>> {
    return this.http.get<ControllerResponse<ApoderadoAsignado[]>>(`${this.baseUrl}/${estudianteId}/apoderados`);
  }

  asignarApoderado(estudianteId: number, request: AsignarApoderadoRequest): Observable<ControllerResponse<ApoderadoAsignado>> {
    return this.http.post<ControllerResponse<ApoderadoAsignado>>(`${this.baseUrl}/${estudianteId}/apoderados`, request);
  }

  quitarApoderado(estudianteId: number, apoderadoId: number): Observable<ControllerResponse<null>> {
    return this.http.patch<ControllerResponse<null>>(`${this.baseUrl}/${estudianteId}/apoderados/${apoderadoId}/quitar`, {});
  }
}