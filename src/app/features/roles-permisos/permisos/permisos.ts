import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PermisoService } from '../../../core/services/permiso';
import { Permiso } from '../../../core/interfaces/rol';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { TableColumn, TableAction, TableActionEvent } from '../../../shared/interfaces/data-table';
import { FormModal } from '../../../shared/components/form-modal/form-modal';
import { FormField } from '../../../shared/interfaces/form-modal';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-permisos',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, DataTable, FormModal],
  templateUrl: './permisos.html',
  styleUrl: './permisos.css'
})
export class Permisos implements OnInit {

  permisos = signal<Permiso[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  incluirInactivos = false;

  modalAbierto = signal(false);
  modalTitulo = '';
  campos: FormField[] = [];
  valoresIniciales: Record<string, any> = {};
  permisoEditando: Permiso | null = null;

  columnas: TableColumn[] = [
    { key: 'codigo', label: 'Código', sortable: true },
    { key: 'descripcion', label: 'Descripción', sortable: true, prioridad: 3 },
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
    { id: 'desactivar', label: 'Desactivar', color: '#A82424', visibleIf: (row: Permiso) => row.activo },
    { id: 'activar', label: 'Activar', color: '#0A6B33', visibleIf: (row: Permiso) => !row.activo },
  ];

  constructor(private permisoService: PermisoService) { }

  ngOnInit(): void {
    this.cargarPermisos();
  }

  cargarPermisos(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.permisoService.listar(this.incluirInactivos).subscribe({
      next: (response) => {
        const conEstadoTexto = response.data.map(p => ({
          ...p,
          estadoTexto: p.activo ? 'Activo' : 'Inactivo'
        }));
        this.permisos.set(conEstadoTexto);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar permisos');
        this.cargando.set(false);
      }
    });
  }

  onToggleInactivos(): void {
    this.cargarPermisos();
  }

  abrirModalCrear(): void {
    this.permisoEditando = null;
    this.modalTitulo = 'Crear permiso';
    this.campos = [
      { key: 'codigo', label: 'Código', type: 'text', required: true, placeholder: 'Ej. NOTA_CREAR' },
      { key: 'descripcion', label: 'Descripción', type: 'textarea', required: true }
    ];
    this.valoresIniciales = {};
    this.modalAbierto.set(true);
  }

  abrirModalEditar(permiso: Permiso): void {
    this.permisoEditando = permiso;
    this.modalTitulo = 'Editar permiso';
    this.campos = [
      { key: 'codigo', label: 'Código', type: 'text', required: true, disabled: true },
      { key: 'descripcion', label: 'Descripción', type: 'textarea', required: true }
    ];
    this.valoresIniciales = { codigo: permiso.codigo, descripcion: permiso.descripcion };
    this.modalAbierto.set(true);
  }

  onAccion(evento: TableActionEvent): void {
    const permiso: Permiso = evento.row;

    switch (evento.actionId) {
      case 'editar':
        this.abrirModalEditar(permiso);
        break;
      case 'activar':
        this.permisoService.activar(permiso.id).subscribe(() => this.cargarPermisos());
        break;
      case 'desactivar':
        this.permisoService.desactivar(permiso.id).subscribe(() => this.cargarPermisos());
        break;
    }
  }

  onGuardar(valores: Record<string, any>): void {
    const request = { codigo: valores['codigo'], descripcion: valores['descripcion'] };

    const accion$ = this.permisoEditando
      ? this.permisoService.actualizar(this.permisoEditando.id, request)
      : this.permisoService.crear(request);

    accion$.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargarPermisos();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
      }
    });
  }
}