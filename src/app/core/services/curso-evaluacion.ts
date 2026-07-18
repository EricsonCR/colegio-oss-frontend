import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CursoEvaluacionResponse } from '../interfaces/notas';
import { ControllerResponse } from '../interfaces/auth';
import { CursoEvaluacion, CursoEvaluacionRequest } from '../interfaces/academico';

@Injectable({ providedIn: 'root' })
export class CursoEvaluacionService {

  private baseUrl = `${environment.apiUrl}/curso-evaluaciones`;

  constructor(private http: HttpClient) { }

  listarPorAulaCurso(aulaCursoId: number): Observable<ControllerResponse<CursoEvaluacionResponse[]>> {
    const params = new HttpParams().set('aulaCursoId', aulaCursoId);
    return this.http.get<ControllerResponse<CursoEvaluacionResponse[]>>(`${this.baseUrl}/por-aula-curso`, { params });
  }

  crear(request: CursoEvaluacionRequest): Observable<ControllerResponse<CursoEvaluacion>> {
    return this.http.post<ControllerResponse<CursoEvaluacion>>(this.baseUrl, request);
  }

  actualizar(id: number, request: CursoEvaluacionRequest): Observable<ControllerResponse<CursoEvaluacion>> {
    return this.http.put<ControllerResponse<CursoEvaluacion>>(`${this.baseUrl}/${id}`, request);
  }
}