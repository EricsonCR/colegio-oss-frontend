import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EstudianteService } from '../../../core/services/estudiante';
import { ApoderadoService } from '../../../core/services/apoderado';
import { Estudiante, Apoderado, ApoderadoAsignado } from '../../../core/interfaces/estudiante';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { TableColumn, TableAction, TableActionEvent } from '../../../shared/interfaces/data-table';
import { FormModal } from '../../../shared/components/form-modal/form-modal';
import { FormField } from '../../../shared/interfaces/form-modal';

@Component({
  selector: 'app-estudiantes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DataTable, FormModal],
  templateUrl: './estudiantes.html',
  styleUrl: './estudiantes.css'
})
export class Estudiantes implements OnInit {

  estudiantes = signal<Estudiante[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  incluirInactivos = false;

  // Modal crear/editar estudiante
  modalAbierto = signal(false);
  modalTitulo = '';
  campos: FormField[] = [];
  valoresIniciales: Record<string, any> = {};
  estudianteEditando: Estudiante | null = null;

  // Modal de apoderados
  modalApoderadosAbierto = signal(false);
  estudianteViendo: Estudiante | null = null;
  apoderadosAsignados = signal<ApoderadoAsignado[]>([]);
  cargandoApoderados = signal(false);
  modalDetalleAbierto = signal(false);
  estudianteDetalle: Estudiante | null = null;
  apoderadosDetalle = signal<ApoderadoAsignado[]>([]);
  cargandoApoderadosDetalle = signal(false);

  // Sub-formulario para agregar apoderado
  mostrarAgregarApoderado = signal(false);
  documentoBuscado = '';
  apoderadoEncontrado: Apoderado | null = null;
  buscandoApoderado = signal(false);
  parentescoNuevo = '';
  esPrincipalNuevo = false;
  errorAgregar = signal<string | null>(null);

  columnas: TableColumn[] = [
    { key: 'numeroDocumento', label: 'Documento', sortable: true },
    { key: 'nombreCompleto', label: 'Nombre', sortable: true },
    { key: 'genero', label: 'Género', prioridad: 3 },
    {
      key: 'estadoTexto', label: 'Estado', type: 'badge', sortable: true,
      badgeConfig: {
        'Activo': { color: '#0A6B33', bg: '#BEF0D2' },
        'Inactivo': { color: '#4A4A4A', bg: '#DCD9CE' }
      }
    }
  ];

  acciones: TableAction[] = [
    { id: 'verDetalle', label: 'Ver detalle' },
    { id: 'editar', label: 'Editar' },
    { id: 'apoderados', label: 'Ver apoderados' },
    { id: 'desactivar', label: 'Desactivar', color: '#A82424', visibleIf: (row: Estudiante) => row.activo },
    { id: 'activar', label: 'Activar', color: '#0A6B33', visibleIf: (row: Estudiante) => !row.activo },
  ];

  constructor(
    private estudianteService: EstudianteService,
    private apoderadoService: ApoderadoService
  ) { }

  ngOnInit(): void {
    this.cargarEstudiantes();
  }

  cargarEstudiantes(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.estudianteService.listar(this.incluirInactivos).subscribe({
      next: (response) => {
        const procesados = response.data.map(e => ({
          ...e,
          nombreCompleto: `${e.nombres} ${e.apellidos}`,
          estadoTexto: e.activo ? 'Activo' : 'Inactivo'
        }));
        this.estudiantes.set(procesados);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar estudiantes');
        this.cargando.set(false);
      }
    });
  }

  onToggleInactivos(): void {
    this.cargarEstudiantes();
  }

  // ---------- Crear / Editar estudiante ----------

  abrirModalCrear(): void {
    this.estudianteEditando = null;
    this.modalTitulo = 'Crear estudiante';
    this.campos = this.construirCampos();
    this.valoresIniciales = { tipoDocumento: 'DNI', genero: 'MASCULINO' };
    this.modalAbierto.set(true);
  }

  abrirModalEditar(estudiante: Estudiante): void {
    this.estudianteEditando = estudiante;
    this.modalTitulo = 'Editar estudiante';
    this.campos = this.construirCampos();
    this.valoresIniciales = {
      tipoDocumento: estudiante.tipoDocumento,
      numeroDocumento: estudiante.numeroDocumento,
      nombres: estudiante.nombres,
      apellidos: estudiante.apellidos,
      fechaNacimiento: estudiante.fechaNacimiento ?? '',
      genero: estudiante.genero ?? 'MASCULINO',
      direccion: estudiante.direccion ?? ''
    };
    this.modalAbierto.set(true);
  }

  abrirModalDetalle(estudiante: Estudiante): void {
    this.estudianteDetalle = estudiante;
    this.modalDetalleAbierto.set(true);
    this.cargandoApoderadosDetalle.set(true);

    this.estudianteService.listarApoderados(estudiante.id).subscribe({
      next: (response) => {
        this.apoderadosDetalle.set(response.data);
        this.cargandoApoderadosDetalle.set(false);
      },
      error: () => this.cargandoApoderadosDetalle.set(false)
    });
  }

  private construirCampos(): FormField[] {
    return [
      {
        key: 'tipoDocumento', label: 'Tipo de documento', type: 'select', required: true, options: [
          { value: 'DNI', label: 'DNI' },
          { value: 'CE', label: 'Carnet de Extranjería' }
        ]
      },
      { key: 'numeroDocumento', label: 'Número de documento', type: 'text', required: true },
      { key: 'nombres', label: 'Nombres', type: 'text', required: true },
      { key: 'apellidos', label: 'Apellidos', type: 'text', required: true },
      { key: 'fechaNacimiento', label: 'Fecha de nacimiento', type: 'text', required: true, placeholder: 'AAAA-MM-DD' },
      {
        key: 'genero', label: 'Género', type: 'select', required: true, options: [
          { value: 'MASCULINO', label: 'Masculino' },
          { value: 'FEMENINO', label: 'Femenino' }
        ]
      },
      { key: 'direccion', label: 'Dirección', type: 'textarea' }
    ];
  }

  onGuardar(valores: Record<string, any>): void {
    const request = {
      tipoDocumento: valores['tipoDocumento'],
      numeroDocumento: valores['numeroDocumento'],
      nombres: valores['nombres'],
      apellidos: valores['apellidos'],
      fechaNacimiento: valores['fechaNacimiento'],
      genero: valores['genero'],
      direccion: valores['direccion'] || undefined
    };

    const accion$ = this.estudianteEditando
      ? this.estudianteService.actualizar(this.estudianteEditando.id, request)
      : this.estudianteService.crear(request);

    accion$.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargarEstudiantes();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
      }
    });
  }

  onAccion(evento: TableActionEvent): void {
    const estudiante: Estudiante = evento.row;

    switch (evento.actionId) {
      case 'verDetalle':
        this.abrirModalDetalle(estudiante);
        break;
      case 'editar':
        this.abrirModalEditar(estudiante);
        break;
      case 'apoderados':
        this.abrirModalApoderados(estudiante);
        break;
      case 'activar':
        this.estudianteService.activar(estudiante.id).subscribe(() => this.cargarEstudiantes());
        break;
      case 'desactivar':
        this.estudianteService.desactivar(estudiante.id).subscribe(() => this.cargarEstudiantes());
        break;
    }
  }

  // ---------- Gestión de apoderados ----------

  abrirModalApoderados(estudiante: Estudiante): void {
    this.estudianteViendo = estudiante;
    this.mostrarAgregarApoderado.set(false);
    this.resetFormularioApoderado();
    this.cargarApoderadosDelEstudiante();
    this.modalApoderadosAbierto.set(true);
  }

  cargarApoderadosDelEstudiante(): void {
    if (!this.estudianteViendo) return;
    this.cargandoApoderados.set(true);

    this.estudianteService.listarApoderados(this.estudianteViendo.id).subscribe({
      next: (response) => {
        this.apoderadosAsignados.set(response.data);
        this.cargandoApoderados.set(false);
      },
      error: () => this.cargandoApoderados.set(false)
    });
  }

  quitarApoderado(apoderadoId: number): void {
    if (!this.estudianteViendo) return;

    this.estudianteService.quitarApoderado(this.estudianteViendo.id, apoderadoId).subscribe({
      next: () => this.cargarApoderadosDelEstudiante(),
      error: (err) => alert(err.error?.message || 'Ocurrió un error')
    });
  }

  resetFormularioApoderado(): void {
    this.documentoBuscado = '';
    this.apoderadoEncontrado = null;
    this.parentescoNuevo = '';
    this.esPrincipalNuevo = false;
    this.errorAgregar.set(null);
  }

  buscarApoderadoPorDocumento(): void {
    if (!this.documentoBuscado.trim()) return;

    this.buscandoApoderado.set(true);
    this.apoderadoEncontrado = null;
    this.errorAgregar.set(null);

    this.apoderadoService.buscarPorDocumento(this.documentoBuscado.trim()).subscribe({
      next: (response) => {
        this.apoderadoEncontrado = response.data;
        this.buscandoApoderado.set(false);
      },
      error: () => {
        this.errorAgregar.set('No se encontró ningún apoderado con ese documento. Regístralo primero desde la pantalla de Apoderados.');
        this.buscandoApoderado.set(false);
      }
    });
  }

  confirmarAgregarApoderado(): void {
    if (!this.estudianteViendo || !this.apoderadoEncontrado || !this.parentescoNuevo.trim()) {
      this.errorAgregar.set('Completa el parentesco antes de continuar');
      return;
    }

    this.estudianteService.asignarApoderado(this.estudianteViendo.id, {
      apoderadoId: this.apoderadoEncontrado.id,
      parentesco: this.parentescoNuevo.trim(),
      esPrincipal: this.esPrincipalNuevo
    }).subscribe({
      next: () => {
        this.mostrarAgregarApoderado.set(false);
        this.resetFormularioApoderado();
        this.cargarApoderadosDelEstudiante();
      },
      error: (err) => {
        this.errorAgregar.set(err.error?.message || 'Ocurrió un error');
      }
    });
  }
}