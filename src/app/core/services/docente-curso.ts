import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DocenteCursoResponse } from '../interfaces/notas';
import { ControllerResponse } from '../interfaces/auth';
import { DocenteCurso, DocenteCursoRequest } from '../interfaces/academico';

@Injectable({ providedIn: 'root' })
export class DocenteCursoService {

  private baseUrl = `${environment.apiUrl}/docente-cursos`;

  constructor(private http: HttpClient) { }

  misCursos(): Observable<ControllerResponse<DocenteCursoResponse[]>> {
    return this.http.get<ControllerResponse<DocenteCursoResponse[]>>(`${this.baseUrl}/mis-cursos`);
  }

  listarPorAulaCurso(aulaCursoId: number): Observable<ControllerResponse<DocenteCursoResponse[]>> {
    const params = new HttpParams().set('aulaCursoId', aulaCursoId);
    return this.http.get<ControllerResponse<DocenteCursoResponse[]>>(`${this.baseUrl}/por-aula-curso`, { params });
  }

  crear(request: DocenteCursoRequest): Observable<ControllerResponse<DocenteCurso>> {
    return this.http.post<ControllerResponse<DocenteCurso>>(this.baseUrl, request);
  }
}