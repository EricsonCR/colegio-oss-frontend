import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComponentesEvaluacion } from './componentes-evaluacion';

describe('ComponentesEvaluacion', () => {
  let component: ComponentesEvaluacion;
  let fixture: ComponentFixture<ComponentesEvaluacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComponentesEvaluacion],
    }).compileComponents();

    fixture = TestBed.createComponent(ComponentesEvaluacion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
