import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CursoEvaluacionService } from '../../../core/services/curso-evaluacion';
import { CursoEvaluacionResponse } from '../../../core/interfaces/notas';

@Component({
  selector: 'app-componentes-evaluacion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './componentes-evaluacion.html',
  styleUrl: './componentes-evaluacion.css'
})
export class ComponentesEvaluacion implements OnInit {

  aulaCursoId!: number;
  componentes = signal<CursoEvaluacionResponse[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);

  constructor(
    private cursoEvaluacionService: CursoEvaluacionService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.aulaCursoId = Number(this.route.snapshot.paramMap.get('aulaCursoId'));
    this.cargando.set(true);

    this.cursoEvaluacionService.listarPorAulaCurso(this.aulaCursoId).subscribe({
      next: (response) => {
        this.componentes.set(response.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar los componentes de evaluación');
        this.cargando.set(false);
      }
    });
  }

  irAConsolidado(componente: CursoEvaluacionResponse): void {
    this.router.navigate(['/notas/consolidado', componente.id]);
  }

  volver(): void {
    this.router.navigate(['/notas']);
  }
}