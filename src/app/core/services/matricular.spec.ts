import { TestBed } from '@angular/core/testing';

import { Matricular } from './matricular';

describe('Matricular', () => {
  let service: Matricular;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Matricular);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
