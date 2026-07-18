import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AulaCurso, AulaCursoRequest } from '../interfaces/academico';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class AulaCursoService {

  private baseUrl = `${environment.apiUrl}/aula-cursos`;

  constructor(private http: HttpClient) {}

  listarPorAula(aulaId: number): Observable<ControllerResponse<AulaCurso[]>> {
    const params = new HttpParams().set('aulaId', aulaId);
    return this.http.get<ControllerResponse<AulaCurso[]>>(this.baseUrl, { params });
  }

  crear(request: AulaCursoRequest): Observable<ControllerResponse<AulaCurso>> {
    return this.http.post<ControllerResponse<AulaCurso>>(this.baseUrl, request);
  }
}