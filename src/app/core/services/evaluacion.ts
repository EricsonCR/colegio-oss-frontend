import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EvaluacionCatalogo } from '../interfaces/academico';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class EvaluacionService {

  private baseUrl = `${environment.apiUrl}/evaluaciones`;

  constructor(private http: HttpClient) { }

  listar(incluirInactivos = false): Observable<ControllerResponse<EvaluacionCatalogo[]>> {
    const params = new HttpParams().set('incluirInactivos', incluirInactivos);
    return this.http.get<ControllerResponse<EvaluacionCatalogo[]>>(this.baseUrl, { params });
  }

  crear(request: { codigo: string; nombre: string }): Observable<ControllerResponse<EvaluacionCatalogo>> {
    return this.http.post<ControllerResponse<EvaluacionCatalogo>>(this.baseUrl, request);
  }
}