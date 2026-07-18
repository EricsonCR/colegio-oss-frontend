import { TestBed } from '@angular/core/testing';

import { CursoEvaluacion } from './curso-evaluacion';

describe('CursoEvaluacion', () => {
  let service: CursoEvaluacion;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CursoEvaluacion);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
