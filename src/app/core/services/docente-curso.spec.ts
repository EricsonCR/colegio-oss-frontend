import { TestBed } from '@angular/core/testing';

import { DocenteCurso } from './docente-curso';

describe('DocenteCurso', () => {
  let service: DocenteCurso;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DocenteCurso);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
