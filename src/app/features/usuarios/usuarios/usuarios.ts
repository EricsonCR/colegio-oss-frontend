import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../../core/services/usuario';
import { RolService } from '../../../core/services/rol';
import { Usuario, EstadoUsuario } from '../../../core/interfaces/usuario';
import { Rol } from '../../../core/interfaces/rol';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { TableColumn, TableAction, TableActionEvent } from '../../../shared/interfaces/data-table';
import { SelectModal, SelectOption } from '../../../shared/components/select-modal/select-modal';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, DataTable, SelectModal],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit {

  usuarios = signal<Usuario[]>([]);
  roles = signal<Rol[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);

  filtroEstado: EstadoUsuario | '' = '';

  modalAbierto = signal(false);
  modalTitulo = '';
  modalTexto = '';
  usuarioSeleccionado: Usuario | null = null;
  modalModo: 'aprobar' | 'cambiarRol' = 'aprobar';

  columnas: TableColumn[] = [
    { key: 'username', label: 'Usuario', sortable: true },
    { key: 'nombreCompleto', label: 'Nombre', sortable: true, prioridad: 2 },
    { key: 'email', label: 'Correo', prioridad: 3 },
    {
      key: 'estado', label: 'Estado', type: 'badge', sortable: true,
      badgeConfig: {
        ACTIVO: { color: '#0A6B33', bg: '#BEF0D2' },
        PENDIENTE: { color: '#9C5D00', bg: '#FBE0AC' },
        BLOQUEADO: { color: '#A82424', bg: '#F7C4C4' },
        INACTIVO: { color: '#4A4A4A', bg: '#DCD9CE' }
      }
    },
    { key: 'rol', label: 'Rol', prioridad: 2 }
  ];

  acciones: TableAction[] = [
    { id: 'aprobar', label: 'Aprobar', visibleIf: (row: Usuario) => row.estado === 'PENDIENTE' },
    { id: 'cambiarRol', label: 'Cambiar rol', visibleIf: (row: Usuario) => row.estado === 'ACTIVO' },
    { id: 'desactivar', label: 'Desactivar', color: '#A83232', visibleIf: (row: Usuario) => row.estado === 'ACTIVO' },
    { id: 'bloquear', label: 'Bloquear', color: '#A83232', visibleIf: (row: Usuario) => row.estado === 'ACTIVO' },
    { id: 'activar', label: 'Activar', color: '#256B45', visibleIf: (row: Usuario) => row.estado === 'INACTIVO' || row.estado === 'BLOQUEADO' },
  ];

  get opcionesRoles(): SelectOption[] {
    return this.roles()
      .filter(r => r.nombre !== 'ADMIN')
      .map(r => ({ value: r.id, label: r.nombre }));
  }

  constructor(private usuarioService: UsuarioService, private rolService: RolService) { }

  ngOnInit(): void {
    this.cargarRoles();
    this.cargarUsuarios();
  }

  cargarRoles(): void {
    this.rolService.listar().subscribe({
      next: (response) => this.roles.set(response.data),
      error: () => { }
    });
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.usuarioService.listar(this.filtroEstado || undefined).subscribe({
      next: (response) => {
        this.usuarios.set(response.data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar usuarios');
        this.cargando.set(false);
      }
    });
  }

  onFiltroChange(): void {
    this.cargarUsuarios();
  }

  onAccion(evento: TableActionEvent): void {
    const usuario: Usuario = evento.row;

    switch (evento.actionId) {
      case 'aprobar':
        this.abrirModal(usuario, 'aprobar');
        break;
      case 'cambiarRol':
        this.abrirModal(usuario, 'cambiarRol');
        break;
      case 'activar':
        this.usuarioService.activar(usuario.id).subscribe(() => this.cargarUsuarios());
        break;
      case 'desactivar':
        this.usuarioService.desactivar(usuario.id).subscribe(() => this.cargarUsuarios());
        break;
      case 'bloquear':
        this.usuarioService.bloquear(usuario.id).subscribe(() => this.cargarUsuarios());
        break;
    }
  }

  abrirModal(usuario: Usuario, modo: 'aprobar' | 'cambiarRol'): void {
    this.usuarioSeleccionado = usuario;
    this.modalModo = modo;
    this.modalTitulo = modo === 'aprobar' ? 'Aprobar usuario' : 'Cambiar rol';
    this.modalTexto = modo === 'aprobar'
      ? `Rol solicitado: ${usuario.rolSolicitado ?? 'ninguno'}. Puedes confirmarlo o elegir otro.`
      : `Selecciona el nuevo rol para ${usuario.nombreCompleto}`;
    this.modalAbierto.set(true);
  }

  onConfirmarModal(rolId: number): void {
    if (!this.usuarioSeleccionado) return;
    const id = this.usuarioSeleccionado.id;

    const accion$ = this.modalModo === 'aprobar'
      ? this.usuarioService.aprobar(id, { rolId })
      : this.usuarioService.cambiarRol(id, { rolId });

    accion$.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargarUsuarios();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
        this.modalAbierto.set(false);
      }
    });
  }
}