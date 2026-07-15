import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MatricularRequest, Matricula } from '../interfaces/matricula';
import { ControllerResponse } from '../interfaces/auth';

@Injectable({ providedIn: 'root' })
export class MatricularService {

  private baseUrl = `${environment.apiUrl}/matriculas`;

  constructor(private http: HttpClient) { }

  matricular(request: MatricularRequest): Observable<ControllerResponse<Matricula>> {
    return this.http.post<ControllerResponse<Matricula>>(this.baseUrl, request);
  }
}