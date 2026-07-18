import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CursoService } from '../../../core/services/curso';
import { Curso } from '../../../core/interfaces/academico';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { TableColumn, TableAction, TableActionEvent } from '../../../shared/interfaces/data-table';
import { FormModal } from '../../../shared/components/form-modal/form-modal';
import { FormField } from '../../../shared/interfaces/form-modal';

@Component({
  selector: 'app-cursos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DataTable, FormModal],
  templateUrl: './cursos.html',
  styleUrl: './cursos.css'
})
export class Cursos implements OnInit {

  cursos = signal<Curso[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  incluirInactivos = false;

  modalAbierto = signal(false);
  modalTitulo = '';
  campos: FormField[] = [];
  valoresIniciales: Record<string, any> = {};
  cursoEditando: Curso | null = null;

  columnas: TableColumn[] = [
    { key: 'codigo', label: 'Código', sortable: true },
    { key: 'nombre', label: 'Nombre', sortable: true },
    {
      key: 'estadoTexto', label: 'Estado', type: 'badge', sortable: true,
      badgeConfig: {
        'Activo': { color: '#0A6B33', bg: '#BEF0D2' },
        'Inactivo': { color: '#4A4A4A', bg: '#DCD9CE' }
      }
    }
  ];

  acciones: TableAction[] = [
    { id: 'editar', label: 'Editar' },
    { id: 'desactivar', label: 'Desactivar', color: '#A82424', visibleIf: (row: Curso) => row.activo },
    { id: 'activar', label: 'Activar', color: '#0A6B33', visibleIf: (row: Curso) => !row.activo },
  ];

  constructor(private cursoService: CursoService) { }

  ngOnInit(): void {
    this.cargarCursos();
  }

  cargarCursos(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.cursoService.listar(this.incluirInactivos).subscribe({
      next: (response) => {
        const procesados = response.data.map(c => ({
          ...c,
          estadoTexto: c.activo ? 'Activo' : 'Inactivo'
        }));
        this.cursos.set(procesados);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar cursos');
        this.cargando.set(false);
      }
    });
  }

  onToggleInactivos(): void {
    this.cargarCursos();
  }

  abrirModalCrear(): void {
    this.cursoEditando = null;
    this.modalTitulo = 'Crear curso';
    this.campos = [
      { key: 'codigo', label: 'Código', type: 'text', required: true, placeholder: 'Ej. MAT' },
      { key: 'nombre', label: 'Nombre', type: 'text', required: true, placeholder: 'Ej. Matemática' }
    ];
    this.valoresIniciales = {};
    this.modalAbierto.set(true);
  }

  abrirModalEditar(curso: Curso): void {
    this.cursoEditando = curso;
    this.modalTitulo = 'Editar curso';
    this.campos = [
      { key: 'codigo', label: 'Código', type: 'text', required: true, disabled: true },
      { key: 'nombre', label: 'Nombre', type: 'text', required: true }
    ];
    this.valoresIniciales = { codigo: curso.codigo, nombre: curso.nombre };
    this.modalAbierto.set(true);
  }

  onAccion(evento: TableActionEvent): void {
    const curso: Curso = evento.row;

    switch (evento.actionId) {
      case 'editar':
        this.abrirModalEditar(curso);
        break;
      case 'activar':
        this.cursoService.activar(curso.id).subscribe(() => this.cargarCursos());
        break;
      case 'desactivar':
        this.cursoService.desactivar(curso.id).subscribe(() => this.cargarCursos());
        break;
    }
  }

  onGuardar(valores: Record<string, any>): void {
    const request = { codigo: valores['codigo'], nombre: valores['nombre'] };

    const accion$ = this.cursoEditando
      ? this.cursoService.actualizar(this.cursoEditando.id, request)
      : this.cursoService.crear(request);

    accion$.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargarCursos();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
      }
    });
  }
}