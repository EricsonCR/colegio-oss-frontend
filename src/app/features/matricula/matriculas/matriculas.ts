import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatriculaService } from '../../../core/services/matricula';
import { Matricula, Nivel, EstadoMatricula, MatriculaRequest } from '../../../core/interfaces/matricula';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { TableColumn, TableAction, TableActionEvent } from '../../../shared/interfaces/data-table';
import { FormModal } from '../../../shared/components/form-modal/form-modal';
import { FormField } from '../../../shared/interfaces/form-modal';

@Component({
  selector: 'app-matriculas',
  standalone: true,
  imports: [CommonModule, FormsModule, DataTable, FormModal],
  templateUrl: './matriculas.html',
  styleUrl: './matriculas.css'
})
export class Matriculas implements OnInit {

  matriculas = signal<Matricula[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);

  filtroPeriodo: number | null = null;
  filtroNivel: Nivel | '' = '';
  filtroGrado: number | null = null;
  filtroEstado: EstadoMatricula | '' = '';

  modalDetalleAbierto = signal(false);
  matriculaDetalle: Matricula | null = null;

  modalEditarAbierto = signal(false);
  campos: FormField[] = [];
  valoresIniciales: Record<string, any> = {};
  matriculaEditando: Matricula | null = null;

  columnas: TableColumn[] = [
    { key: 'estudianteNombre', label: 'Estudiante', sortable: true },
    { key: 'periodo', label: 'Periodo', sortable: true, prioridad: 3 },
    { key: 'nivelGradoSeccion', label: 'Nivel / Grado / Sección', prioridad: 2 },
    { key: 'tipoMatricula', label: 'Tipo', prioridad: 3 },
    {
      key: 'estado', label: 'Estado', type: 'badge', sortable: true,
      badgeConfig: {
        ACTIVA: { color: '#0A6B33', bg: '#BEF0D2' },
        RETIRADA: { color: '#A82424', bg: '#F7C4C4' },
        TRASLADADA: { color: '#9C5D00', bg: '#FBE0AC' }
      }
    }
  ];

  acciones: TableAction[] = [
    { id: 'verDetalle', label: 'Ver detalle' },
    { id: 'editar', label: 'Editar', visibleIf: (row: Matricula) => row.estado === 'ACTIVA' },
    { id: 'retirar', label: 'Retirar', color: '#A82424', visibleIf: (row: Matricula) => row.estado === 'ACTIVA' },
    { id: 'trasladar', label: 'Trasladar', color: '#9C5D00', visibleIf: (row: Matricula) => row.estado === 'ACTIVA' },
  ];

  constructor(private matriculaService: MatriculaService, private router: Router) { }

  ngOnInit(): void {
    this.cargarMatriculas();
  }

  cargarMatriculas(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.matriculaService.listar(this.filtroPeriodo, this.filtroNivel, this.filtroGrado, this.filtroEstado).subscribe({
      next: (response) => {
        const procesadas = response.data.map(m => ({
          ...m,
          estudianteNombre: `${m.estudiante.nombres} ${m.estudiante.apellidos}`,
          nivelGradoSeccion: `${m.nivel} - ${m.grado}${m.seccion}`
        }));
        this.matriculas.set(procesadas);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar matrículas');
        this.cargando.set(false);
      }
    });
  }

  onFiltroChange(): void {
    this.cargarMatriculas();
  }

  irAMatricular(): void {
    this.router.navigate(['/matricular']);
  }

  abrirModalDetalle(matricula: Matricula): void {
    this.matriculaDetalle = matricula;
    this.modalDetalleAbierto.set(true);
  }

  abrirModalEditar(matricula: Matricula): void {
    this.matriculaEditando = matricula;
    this.campos = [
      {
        key: 'nivel', label: 'Nivel', type: 'select', required: true, options: [
          { value: 'INICIAL', label: 'Inicial' },
          { value: 'PRIMARIA', label: 'Primaria' },
          { value: 'SECUNDARIA', label: 'Secundaria' }
        ]
      },
      { key: 'grado', label: 'Grado', type: 'text', required: true },
      { key: 'seccion', label: 'Sección', type: 'text', required: true },
      { key: 'fechaMatricula', label: 'Fecha de matrícula (AAAA-MM-DD)', type: 'text', required: true },
      {
        key: 'tipoMatricula', label: 'Tipo de matrícula', type: 'select', required: true, options: [
          { value: 'INGRESANTE', label: 'Ingresante' },
          { value: 'PROMOVIDO', label: 'Promovido' },
          { value: 'REPITENTE', label: 'Repitente' },
          { value: 'TRASLADO', label: 'Traslado' }
        ]
      }
    ];
    this.valoresIniciales = {
      nivel: matricula.nivel,
      grado: matricula.grado,
      seccion: matricula.seccion,
      fechaMatricula: matricula.fechaMatricula,
      tipoMatricula: matricula.tipoMatricula
    };
    this.modalEditarAbierto.set(true);
  }

  onAccion(evento: TableActionEvent): void {
    const matricula: Matricula = evento.row;

    switch (evento.actionId) {
      case 'verDetalle':
        this.abrirModalDetalle(matricula);
        break;
      case 'editar':
        this.abrirModalEditar(matricula);
        break;
      case 'retirar':
        if (confirm('¿Confirmas retirar esta matrícula?')) {
          this.matriculaService.retirar(matricula.id).subscribe(() => this.cargarMatriculas());
        }
        break;
      case 'trasladar':
        if (confirm('¿Confirmas marcar esta matrícula como trasladada?')) {
          this.matriculaService.trasladar(matricula.id).subscribe(() => this.cargarMatriculas());
        }
        break;
    }
  }

  onGuardarEdicion(valores: Record<string, any>): void {
    if (!this.matriculaEditando) return;

    const request: MatriculaRequest = {
      nivel: valores['nivel'],
      grado: Number(valores['grado']),
      seccion: valores['seccion'],
      fechaMatricula: valores['fechaMatricula'],
      tipoMatricula: valores['tipoMatricula']
    };

    this.matriculaService.actualizar(this.matriculaEditando.id, request).subscribe({
      next: () => {
        this.modalEditarAbierto.set(false);
        this.cargarMatriculas();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
      }
    });
  }
}