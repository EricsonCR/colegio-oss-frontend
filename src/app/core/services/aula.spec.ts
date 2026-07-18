import { TestBed } from '@angular/core/testing';

import { AulaService } from './aula';

describe('Aula', () => {
  let service: AulaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AulaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
