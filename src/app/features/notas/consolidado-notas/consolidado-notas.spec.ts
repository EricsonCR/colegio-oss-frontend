import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsolidadoNotas } from './consolidado-notas';

describe('ConsolidadoNotas', () => {
  let component: ConsolidadoNotas;
  let fixture: ComponentFixture<ConsolidadoNotas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsolidadoNotas],
    }).compileComponents();

    fixture = TestBed.createComponent(ConsolidadoNotas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
