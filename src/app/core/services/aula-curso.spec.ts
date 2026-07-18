import { TestBed } from '@angular/core/testing';

import { AulaCurso } from './aula-curso';

describe('AulaCurso', () => {
  let service: AulaCurso;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AulaCurso);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
