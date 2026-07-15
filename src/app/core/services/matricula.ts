import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Matricula, MatriculaRequest, Nivel, EstadoMatricula } from '../interfaces/matricula';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class MatriculaService {

  private baseUrl = `${environment.apiUrl}/matriculas`;

  constructor(private http: HttpClient) { }

  listar(periodo?: number | null, nivel?: Nivel | '', grado?: number | null, estado?: EstadoMatricula | ''): Observable<ControllerResponse<Matricula[]>> {
    let params = new HttpParams();
    if (periodo) params = params.set('periodo', periodo);
    if (nivel) params = params.set('nivel', nivel);
    if (grado) params = params.set('grado', grado);
    if (estado) params = params.set('estado', estado);

    return this.http.get<ControllerResponse<Matricula[]>>(this.baseUrl, { params });
  }

  obtenerPorId(id: number): Observable<ControllerResponse<Matricula>> {
    return this.http.get<ControllerResponse<Matricula>>(`${this.baseUrl}/${id}`);
  }

  actualizar(id: number, request: MatriculaRequest): Observable<ControllerResponse<Matricula>> {
    return this.http.put<ControllerResponse<Matricula>>(`${this.baseUrl}/${id}`, request);
  }

  retirar(id: number): Observable<ControllerResponse<Matricula>> {
    return this.http.patch<ControllerResponse<Matricula>>(`${this.baseUrl}/${id}/retirar`, {});
  }

  trasladar(id: number): Observable<ControllerResponse<Matricula>> {
    return this.http.patch<ControllerResponse<Matricula>>(`${this.baseUrl}/${id}/trasladar`, {});
  }
}