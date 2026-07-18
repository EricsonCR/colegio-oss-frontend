import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AulaService } from '../../../core/services/aula';
import { Aula, EvaluacionCatalogo } from '../../../core/interfaces/academico';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { TableColumn, TableAction, TableActionEvent } from '../../../shared/interfaces/data-table';
import { FormModal } from '../../../shared/components/form-modal/form-modal';
import { FormField } from '../../../shared/interfaces/form-modal';
import { AulaCursoService } from '../../../core/services/aula-curso';
import { CursoService } from '../../../core/services/curso';
import { AulaCurso, Curso } from '../../../core/interfaces/academico';

import { DocenteCursoService } from '../../../core/services/docente-curso';
import { CursoEvaluacionService } from '../../../core/services/curso-evaluacion';
import { EvaluacionService } from '../../../core/services/evaluacion';
import { UsuarioService } from '../../../core/services/usuario';
import { CursoEvaluacionResponse, DocenteCursoResponse } from '../../../core/interfaces/notas';
import { Usuario } from '../../../core/interfaces/usuario';

@Component({
  selector: 'app-aulas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DataTable, FormModal],
  templateUrl: './aulas.html',
  styleUrl: './aulas.css'
})
export class Aulas implements OnInit {

  aulas = signal<Aula[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  incluirInactivos = false;

  modalAbierto = signal(false);
  modalTitulo = '';
  campos: FormField[] = [];
  valoresIniciales: Record<string, any> = {};
  aulaEditando: Aula | null = null;

  modalCursosAbierto = signal(false);
  aulaViendo: Aula | null = null;
  cursosAsignados = signal<AulaCurso[]>([]);
  cargandoCursos = signal(false);

  cursosDisponibles = signal<Curso[]>([]);
  mostrarAgregarCurso = signal(false);
  cursoSeleccionadoId: number | null = null;
  horasNuevo: number | null = null;
  errorAgregarCurso = signal<string | null>(null);

  modalConfigurarAbierto = signal(false);
  aulaCursoConfigurando: AulaCurso | null = null;

  // Docente
  docenteAsignado = signal<DocenteCursoResponse | null>(null);
  cargandoDocente = signal(false);
  docentesDisponibles = signal<Usuario[]>([]);
  docenteSeleccionadoId: number | null = null;
  mostrarAsignarDocente = signal(false);
  errorDocente = signal<string | null>(null);

  // Evaluaciones
  evaluacionesDelCurso = signal<CursoEvaluacionResponse[]>([]);
  cargandoEvaluaciones = signal(false);
  catalogoEvaluaciones = signal<EvaluacionCatalogo[]>([]);
  mostrarAgregarEvaluacion = signal(false);
  evaluacionEditando: CursoEvaluacionResponse | null = null;
  formEvaluacion = {
    bimestre: 1,
    evaluacionId: null as number | null,
    nombre: '',
    porcentaje: null as number | null
  };
  errorEvaluacion = signal<string | null>(null);

  columnas: TableColumn[] = [
    { key: 'periodo', label: 'Periodo', sortable: true },
    { key: 'nivel', label: 'Nivel', sortable: true },
    { key: 'grado', label: 'Grado', sortable: true },
    { key: 'seccion', label: 'Sección', sortable: true },
    {
      key: 'estadoTexto', label: 'Estado', type: 'badge', sortable: true,
      badgeConfig: {
        'Activo': { color: '#0A6B33', bg: '#BEF0D2' },
        'Inactivo': { color: '#4A4A4A', bg: '#DCD9CE' }
      }
    }
  ];

  acciones: TableAction[] = [
    { id: 'cursos', label: 'Gestionar cursos' },
    { id: 'editar', label: 'Editar' },
    { id: 'desactivar', label: 'Desactivar', color: '#A82424', visibleIf: (row: Aula) => row.activo },
    { id: 'activar', label: 'Activar', color: '#0A6B33', visibleIf: (row: Aula) => !row.activo },
  ];

  constructor(
    private aulaService: AulaService,
    private aulaCursoService: AulaCursoService,
    private cursoService: CursoService,
    private docenteCursoService: DocenteCursoService,
    private cursoEvaluacionService: CursoEvaluacionService,
    private evaluacionService: EvaluacionService,
    private usuarioService: UsuarioService
  ) { }

  ngOnInit(): void {
    this.cargarAulas();
  }

  cargarAulas(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.aulaService.listar(this.incluirInactivos).subscribe({
      next: (response) => {
        const procesadas = response.data.map(a => ({
          ...a,
          estadoTexto: a.activo ? 'Activo' : 'Inactivo'
        }));
        this.aulas.set(procesadas);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar aulas');
        this.cargando.set(false);
      }
    });
  }

  onToggleInactivos(): void {
    this.cargarAulas();
  }

  abrirModalCrear(): void {
    this.aulaEditando = null;
    this.modalTitulo = 'Crear aula';
    this.campos = this.construirCampos();
    this.valoresIniciales = { periodo: new Date().getFullYear(), nivel: 'PRIMARIA' };
    this.modalAbierto.set(true);
  }

  abrirModalEditar(aula: Aula): void {
    this.aulaEditando = aula;
    this.modalTitulo = 'Editar aula';
    this.campos = this.construirCampos();
    this.valoresIniciales = {
      periodo: aula.periodo,
      nivel: aula.nivel,
      grado: aula.grado,
      seccion: aula.seccion
    };
    this.modalAbierto.set(true);
  }

  private construirCampos(): FormField[] {
    return [
      { key: 'periodo', label: 'Periodo', type: 'text', required: true, placeholder: 'Ej. 2026' },
      {
        key: 'nivel', label: 'Nivel', type: 'select', required: true, options: [
          { value: 'INICIAL', label: 'Inicial' },
          { value: 'PRIMARIA', label: 'Primaria' },
          { value: 'SECUNDARIA', label: 'Secundaria' }
        ]
      },
      { key: 'grado', label: 'Grado', type: 'text', required: true, placeholder: 'Ej. 1' },
      { key: 'seccion', label: 'Sección', type: 'text', required: true, placeholder: 'Ej. A' }
    ];
  }

  onAccion(evento: TableActionEvent): void {
    const aula: Aula = evento.row;

    switch (evento.actionId) {
      case 'editar':
        this.abrirModalEditar(aula);
        break;
      case 'cursos':
        this.abrirModalCursos(aula);
        break;
      case 'activar':
        this.aulaService.activar(aula.id).subscribe(() => this.cargarAulas());
        break;
      case 'desactivar':
        this.aulaService.desactivar(aula.id).subscribe(() => this.cargarAulas());
        break;
    }
  }

  onGuardar(valores: Record<string, any>): void {
    const request = {
      periodo: Number(valores['periodo']),
      nivel: valores['nivel'],
      grado: Number(valores['grado']),
      seccion: valores['seccion']
    };

    const accion$ = this.aulaEditando
      ? this.aulaService.actualizar(this.aulaEditando.id, request)
      : this.aulaService.crear(request);

    accion$.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargarAulas();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
      }
    });
  }

  abrirModalCursos(aula: Aula): void {
    this.aulaViendo = aula;
    this.mostrarAgregarCurso.set(false);
    this.cursoSeleccionadoId = null;
    this.horasNuevo = null;
    this.errorAgregarCurso.set(null);
    this.cargarCursosDelAula();
    this.cargarCursosDisponibles();
    this.modalCursosAbierto.set(true);
  }

  cargarCursosDelAula(): void {
    if (!this.aulaViendo) return;
    this.cargandoCursos.set(true);

    this.aulaCursoService.listarPorAula(this.aulaViendo.id).subscribe({
      next: (response) => {
        this.cursosAsignados.set(response.data);
        this.cargandoCursos.set(false);
      },
      error: () => this.cargandoCursos.set(false)
    });
  }

  cargarCursosDisponibles(): void {
    this.cursoService.listar(false).subscribe({
      next: (response) => this.cursosDisponibles.set(response.data),
      error: () => { }
    });
  }

  confirmarAgregarCurso(): void {
    if (!this.aulaViendo || !this.cursoSeleccionadoId) {
      this.errorAgregarCurso.set('Selecciona un curso');
      return;
    }

    this.aulaCursoService.crear({
      aulaId: this.aulaViendo.id,
      cursoId: this.cursoSeleccionadoId,
      horasSemana: this.horasNuevo ?? undefined
    }).subscribe({
      next: () => {
        this.mostrarAgregarCurso.set(false);
        this.cursoSeleccionadoId = null;
        this.horasNuevo = null;
        this.cargarCursosDelAula();
      },
      error: (err) => {
        this.errorAgregarCurso.set(err.error?.message || 'Ocurrió un error');
      }
    });
  }

  // ---------- Abrir modal Configurar ----------

  abrirModalConfigurar(aulaCurso: AulaCurso): void {
    this.aulaCursoConfigurando = aulaCurso;
    this.mostrarAsignarDocente.set(false);
    this.mostrarAgregarEvaluacion.set(false);
    this.errorDocente.set(null);
    this.errorEvaluacion.set(null);
    this.cargarDocenteAsignado();
    this.cargarEvaluacionesDelCurso();
    this.modalConfigurarAbierto.set(true);
  }

  // ---------- Docente ----------

  cargarDocenteAsignado(): void {
    if (!this.aulaCursoConfigurando) return;
    this.cargandoDocente.set(true);

    this.docenteCursoService.listarPorAulaCurso(this.aulaCursoConfigurando.id).subscribe({
      next: (response) => {
        this.docenteAsignado.set(response.data.length > 0 ? response.data[0] : null);
        this.cargandoDocente.set(false);
      },
      error: () => this.cargandoDocente.set(false)
    });
  }

  abrirAsignarDocente(): void {
    this.mostrarAsignarDocente.set(true);
    this.docenteSeleccionadoId = null;
    this.errorDocente.set(null);

    this.usuarioService.listar('ACTIVO').subscribe({
      next: (response) => {
        this.docentesDisponibles.set(response.data.filter(u => u.rol === 'DOCENTE'));
      },
      error: () => { }
    });
  }

  confirmarAsignarDocente(): void {
    if (!this.aulaCursoConfigurando || !this.docenteSeleccionadoId) {
      this.errorDocente.set('Selecciona un docente');
      return;
    }

    this.docenteCursoService.crear({
      aulaCursoId: this.aulaCursoConfigurando.id,
      usuarioId: this.docenteSeleccionadoId
    }).subscribe({
      next: () => {
        this.mostrarAsignarDocente.set(false);
        this.cargarDocenteAsignado();
      },
      error: (err) => {
        this.errorDocente.set(err.error?.message || 'Ocurrió un error');
      }
    });
  }

  // ---------- Evaluaciones ----------

  cargarEvaluacionesDelCurso(): void {
    if (!this.aulaCursoConfigurando) return;
    this.cargandoEvaluaciones.set(true);

    this.cursoEvaluacionService.listarPorAulaCurso(this.aulaCursoConfigurando.id).subscribe({
      next: (response) => {
        this.evaluacionesDelCurso.set(response.data);
        this.cargandoEvaluaciones.set(false);
      },
      error: () => this.cargandoEvaluaciones.set(false)
    });
  }

  abrirAgregarEvaluacion(): void {
    this.evaluacionEditando = null;
    this.mostrarAgregarEvaluacion.set(true);
    this.formEvaluacion = { bimestre: 1, evaluacionId: null, nombre: '', porcentaje: null };
    this.errorEvaluacion.set(null);
    this.cargarCatalogoEvaluaciones();
  }

  abrirEditarEvaluacion(evaluacion: CursoEvaluacionResponse): void {
    this.evaluacionEditando = evaluacion;
    this.mostrarAgregarEvaluacion.set(true);
    this.formEvaluacion = {
      bimestre: evaluacion.bimestre,
      evaluacionId: evaluacion.evaluacion.id,
      nombre: evaluacion.nombre ?? '',
      porcentaje: evaluacion.porcentaje
    };
    this.errorEvaluacion.set(null);
    this.cargarCatalogoEvaluaciones();
  }

  cargarCatalogoEvaluaciones(): void {
    this.evaluacionService.listar(false).subscribe({
      next: (response) => this.catalogoEvaluaciones.set(response.data),
      error: () => { }
    });
  }

  confirmarEvaluacion(): void {
    if (!this.aulaCursoConfigurando || !this.formEvaluacion.evaluacionId || !this.formEvaluacion.porcentaje) {
      this.errorEvaluacion.set('Completa todos los campos obligatorios');
      return;
    }

    const request = {
      aulaCursoId: this.aulaCursoConfigurando.id,
      bimestre: this.formEvaluacion.bimestre,
      evaluacionId: this.formEvaluacion.evaluacionId,
      nombre: this.formEvaluacion.nombre || undefined,
      porcentaje: this.formEvaluacion.porcentaje
    };

    const accion$ = this.evaluacionEditando
      ? this.cursoEvaluacionService.actualizar(this.evaluacionEditando.id, request)
      : this.cursoEvaluacionService.crear(request);

    accion$.subscribe({
      next: () => {
        this.mostrarAgregarEvaluacion.set(false);
        this.cargarEvaluacionesDelCurso();
      },
      error: (err) => {
        this.errorEvaluacion.set(err.error?.message || 'Ocurrió un error');
      }
    });
  }
}