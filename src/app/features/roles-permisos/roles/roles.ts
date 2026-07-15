import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RolService } from '../../../core/services/rol';
import { PermisoService } from '../../../core/services/permiso';
import { Rol, Permiso } from '../../../core/interfaces/rol';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { TableColumn, TableAction, TableActionEvent } from '../../../shared/interfaces/data-table';
import { FormModal } from '../../../shared/components/form-modal/form-modal';
import { FormField } from '../../../shared/interfaces/form-modal';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DataTable, FormModal],
  templateUrl: './roles.html',
  styleUrl: './roles.css'
})
export class Roles implements OnInit {

  roles = signal<Rol[]>([]);
  permisosDisponibles = signal<Permiso[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  incluirInactivos = false;

  modalAbierto = signal(false);
  modalTitulo = '';
  campos: FormField[] = [];
  valoresIniciales: Record<string, any> = {};
  rolEditando: Rol | null = null;

  busquedaPermisos = signal('');
  modalVerPermisosAbierto = signal(false);
  rolViendo: Rol | null = null;
  modalPermisosAbierto = signal(false);
  rolAsignando: Rol | null = null;
  permisosSeleccionados = signal<Set<number>>(new Set());

  columnas: TableColumn[] = [
    { key: 'nombre', label: 'Nombre', sortable: true },
    { key: 'descripcion', label: 'Descripción', sortable: true, prioridad: 3 },
    { key: 'cantidadPermisos', label: 'Permisos', sortable: true, prioridad: 2 },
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
    { id: 'verPermisos', label: 'Ver permisos' },
    { id: 'permisos', label: 'Asignar permisos' },
    { id: 'desactivar', label: 'Desactivar', color: '#A82424', visibleIf: (row: Rol) => row.activo },
    { id: 'activar', label: 'Activar', color: '#0A6B33', visibleIf: (row: Rol) => !row.activo },
  ];

  permisosFiltrados = computed(() => {
    const termino = this.busquedaPermisos().toLowerCase().trim();
    if (!termino) return this.permisosDisponibles();

    return this.permisosDisponibles().filter(p =>
      p.codigo.toLowerCase().includes(termino) ||
      p.descripcion.toLowerCase().includes(termino)
    );
  });

  constructor(private rolService: RolService, private permisoService: PermisoService) { }

  ngOnInit(): void {
    this.cargarRoles();
    this.cargarPermisosDisponibles();
  }

  cargarRoles(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.rolService.listar(this.incluirInactivos).subscribe({
      next: (response) => {
        const conEstadoTexto = response.data.map(r => ({
          ...r,
          estadoTexto: r.activo ? 'Activo' : 'Inactivo',
          cantidadPermisos: (r.permisos ?? []).length + (r.permisos && r.permisos.length === 1 ? ' permiso' : ' permisos')
        }));
        this.roles.set(conEstadoTexto);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar roles');
        this.cargando.set(false);
      }
    });
  }

  cargarPermisosDisponibles(): void {
    this.permisoService.listar(false).subscribe({
      next: (response) => this.permisosDisponibles.set(response.data),
      error: () => { }
    });
  }

  onToggleInactivos(): void {
    this.cargarRoles();
  }

  abrirModalCrear(): void {
    this.rolEditando = null;
    this.modalTitulo = 'Crear rol';
    this.campos = [
      { key: 'nombre', label: 'Nombre', type: 'text', required: true, placeholder: 'Ej. COORDINADOR' },
      { key: 'descripcion', label: 'Descripción', type: 'textarea', required: true }
    ];
    this.valoresIniciales = {};
    this.modalAbierto.set(true);
  }

  abrirModalEditar(rol: Rol): void {
    this.rolEditando = rol;
    this.modalTitulo = 'Editar rol';
    this.campos = [
      { key: 'nombre', label: 'Nombre', type: 'text', required: true, disabled: true },
      { key: 'descripcion', label: 'Descripción', type: 'textarea', required: true }
    ];
    this.valoresIniciales = { nombre: rol.nombre, descripcion: rol.descripcion };
    this.modalAbierto.set(true);
  }

  abrirModalPermisos(rol: Rol): void {
    this.rolAsignando = rol;
    const idsActuales = new Set((rol.permisos ?? []).map(p => p.id));
    this.permisosSeleccionados.set(idsActuales);
    this.busquedaPermisos.set('');
    this.modalPermisosAbierto.set(true);
  }

  abrirModalVerPermisos(rol: Rol): void {
    this.rolViendo = rol;
    this.modalVerPermisosAbierto.set(true);
  }

  togglePermiso(id: number): void {
    const actuales = new Set(this.permisosSeleccionados());
    if (actuales.has(id)) {
      actuales.delete(id);
    } else {
      actuales.add(id);
    }
    this.permisosSeleccionados.set(actuales);
  }

  onAccion(evento: TableActionEvent): void {
    const rol: Rol = evento.row;

    switch (evento.actionId) {
      case 'editar':
        this.abrirModalEditar(rol);
        break;
      case 'verPermisos':
        this.abrirModalVerPermisos(rol);
        break;
      case 'permisos':
        this.abrirModalPermisos(rol);
        break;
      case 'activar':
        this.rolService.activar(rol.id).subscribe(() => this.cargarRoles());
        break;
      case 'desactivar':
        this.rolService.desactivar(rol.id).subscribe(() => this.cargarRoles());
        break;
    }
  }

  onGuardar(valores: Record<string, any>): void {
    const request = { nombre: valores['nombre'], descripcion: valores['descripcion'] };

    const accion$ = this.rolEditando
      ? this.rolService.actualizar(this.rolEditando.id, request)
      : this.rolService.crear(request);

    accion$.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargarRoles();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
      }
    });
  }

  onGuardarPermisos(): void {
    if (!this.rolAsignando) return;

    const permisoIds = Array.from(this.permisosSeleccionados());

    this.rolService.asignarPermisos(this.rolAsignando.id, { permisoIds }).subscribe({
      next: () => {
        this.modalPermisosAbierto.set(false);
        this.cargarRoles();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
      }
    });
  }
}