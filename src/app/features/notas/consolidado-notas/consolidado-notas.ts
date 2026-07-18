import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NotaService } from '../../../core/services/nota';
import { ConsolidadoNotaResponse, ConsolidadoNotaItem } from '../../../core/interfaces/notas';

@Component({
  selector: 'app-consolidado-notas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './consolidado-notas.html',
  styleUrl: './consolidado-notas.css'
})
export class ConsolidadoNotas implements OnInit {

  cursoEvaluacionId!: number;
  consolidado = signal<ConsolidadoNotaResponse | null>(null);
  cargando = signal(false);
  error = signal<string | null>(null);
  guardandoId = signal<number | null>(null);

  valoresEditables: Record<number, number | null> = {};

  constructor(
    private notaService: NotaService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cursoEvaluacionId = Number(this.route.snapshot.paramMap.get('cursoEvaluacionId'));
    this.cargarConsolidado();
  }

  cargarConsolidado(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.notaService.obtenerConsolidado(this.cursoEvaluacionId).subscribe({
      next: (response) => {
        this.consolidado.set(response.data);
        this.valoresEditables = {};
        response.data.estudiantes.forEach(e => {
          this.valoresEditables[e.matriculaId] = e.valor;
        });
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar el consolidado');
        this.cargando.set(false);
      }
    });
  }

  guardarNota(item: ConsolidadoNotaItem): void {
    const valor = this.valoresEditables[item.matriculaId];
    if (valor == null || valor < 0 || valor > 20) {
      alert('Ingresa una nota válida entre 0 y 20');
      return;
    }

    this.guardandoId.set(item.matriculaId);

    this.notaService.registrar({
      cursoEvaluacionId: this.cursoEvaluacionId,
      matriculaId: item.matriculaId,
      valor: valor
    }).subscribe({
      next: () => {
        this.guardandoId.set(null);
        this.cargarConsolidado();
      },
      error: (err) => {
        this.guardandoId.set(null);
        alert(err.error?.message || 'Ocurrió un error al guardar');
      }
    });
  }

  volver(): void {
    window.history.back();
  }
}