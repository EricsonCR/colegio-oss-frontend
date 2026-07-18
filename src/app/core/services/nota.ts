import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ConsolidadoNotaResponse, NotaRequest } from '../interfaces/notas';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class NotaService {

  private baseUrl = `${environment.apiUrl}/notas`;

  constructor(private http: HttpClient) { }

  obtenerConsolidado(cursoEvaluacionId: number): Observable<ControllerResponse<ConsolidadoNotaResponse>> {
    const params = new HttpParams().set('cursoEvaluacionId', cursoEvaluacionId);
    return this.http.get<ControllerResponse<ConsolidadoNotaResponse>>(`${this.baseUrl}/consolidado`, { params });
  }

  registrar(request: NotaRequest): Observable<ControllerResponse<any>> {
    return this.http.post<ControllerResponse<any>>(this.baseUrl, request);
  }
}