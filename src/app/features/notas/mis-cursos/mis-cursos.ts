import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DocenteCursoService } from '../../../core/services/docente-curso';
import { DocenteCursoResponse } from '../../../core/interfaces/notas';

@Component({
  selector: 'app-mis-cursos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mis-cursos.html',
  styleUrl: './mis-cursos.css'
})
export class MisCursos implements OnInit {

  cursos = signal<DocenteCursoResponse[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);

  constructor(private docenteCursoService: DocenteCursoService, private router: Router) { }

  ngOnInit(): void {
    this.cargando.set(true);
    this.docenteCursoService.misCursos().subscribe({
      next: (response) => {
        this.cursos.set(response.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar tus cursos');
        this.cargando.set(false);
      }
    });
  }

  irAComponentes(docenteCurso: DocenteCursoResponse): void {
    this.router.navigate(['/notas/componentes', docenteCurso.aulaCurso.id]);
  }
}