import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApoderadoService } from '../../../core/services/apoderado';
import { Apoderado } from '../../../core/interfaces/estudiante';
import { DataTable } from '../../../shared/components/data-table/data-table';
import { TableColumn, TableAction, TableActionEvent } from '../../../shared/interfaces/data-table';
import { FormModal } from '../../../shared/components/form-modal/form-modal';
import { FormField } from '../../../shared/interfaces/form-modal';

@Component({
  selector: 'app-apoderados',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DataTable, FormModal],
  templateUrl: './apoderados.html',
  styleUrl: './apoderados.css'
})
export class Apoderados implements OnInit {

  apoderados = signal<Apoderado[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  incluirInactivos = false;

  modalDetalleAbierto = signal(false);
  apoderadoDetalle: Apoderado | null = null;
  modalAbierto = signal(false);
  modalTitulo = '';
  campos: FormField[] = [];
  valoresIniciales: Record<string, any> = {};
  apoderadoEditando: Apoderado | null = null;

  columnas: TableColumn[] = [
    { key: 'numeroDocumento', label: 'Documento', sortable: true },
    { key: 'nombreCompleto', label: 'Nombre', sortable: true },
    { key: 'telefono', label: 'Teléfono', prioridad: 3 },
    { key: 'email', label: 'Correo', prioridad: 2 },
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
    { id: 'desactivar', label: 'Desactivar', color: '#A82424', visibleIf: (row: Apoderado) => row.activo },
    { id: 'activar', label: 'Activar', color: '#0A6B33', visibleIf: (row: Apoderado) => !row.activo },
  ];

  constructor(private apoderadoService: ApoderadoService) { }

  ngOnInit(): void {
    this.cargarApoderados();
  }

  cargarApoderados(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.apoderadoService.listar(this.incluirInactivos).subscribe({
      next: (response) => {
        const procesados = response.data.map(a => ({
          ...a,
          nombreCompleto: `${a.nombres} ${a.apellidos}`,
          estadoTexto: a.activo ? 'Activo' : 'Inactivo'
        }));
        this.apoderados.set(procesados);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Error al cargar apoderados');
        this.cargando.set(false);
      }
    });
  }

  onToggleInactivos(): void {
    this.cargarApoderados();
  }

  abrirModalDetalle(apoderado: Apoderado): void {
    this.apoderadoDetalle = apoderado;
    this.modalDetalleAbierto.set(true);
  }

  abrirModalCrear(): void {
    this.apoderadoEditando = null;
    this.modalTitulo = 'Crear apoderado';
    this.campos = [
      {
        key: 'tipoDocumento', label: 'Tipo de documento', type: 'select', required: true, options: [
          { value: 'DNI', label: 'DNI' },
          { value: 'CE', label: 'Carnet de Extranjería' }
        ]
      },
      { key: 'numeroDocumento', label: 'Número de documento', type: 'text', required: true },
      { key: 'nombres', label: 'Nombres', type: 'text', required: true },
      { key: 'apellidos', label: 'Apellidos', type: 'text', required: true },
      { key: 'telefono', label: 'Teléfono', type: 'text' },
      { key: 'email', label: 'Correo electrónico', type: 'text' },
      { key: 'direccion', label: 'Dirección', type: 'textarea' }
    ];
    this.valoresIniciales = { tipoDocumento: 'DNI' };
    this.modalAbierto.set(true);
  }

  abrirModalEditar(apoderado: Apoderado): void {
    this.apoderadoEditando = apoderado;
    this.modalTitulo = 'Editar apoderado';
    this.campos = [
      {
        key: 'tipoDocumento', label: 'Tipo de documento', type: 'select', required: true, options: [
          { value: 'DNI', label: 'DNI' },
          { value: 'CE', label: 'Carnet de Extranjería' }
        ]
      },
      { key: 'numeroDocumento', label: 'Número de documento', type: 'text', required: true },
      { key: 'nombres', label: 'Nombres', type: 'text', required: true },
      { key: 'apellidos', label: 'Apellidos', type: 'text', required: true },
      { key: 'telefono', label: 'Teléfono', type: 'text' },
      { key: 'email', label: 'Correo electrónico', type: 'text' },
      { key: 'direccion', label: 'Dirección', type: 'textarea' }
    ];
    this.valoresIniciales = {
      tipoDocumento: apoderado.tipoDocumento,
      numeroDocumento: apoderado.numeroDocumento,
      nombres: apoderado.nombres,
      apellidos: apoderado.apellidos,
      telefono: apoderado.telefono ?? '',
      email: apoderado.email ?? '',
      direccion: apoderado.direccion ?? ''
    };
    this.modalAbierto.set(true);
  }

  onAccion(evento: TableActionEvent): void {
    const apoderado: Apoderado = evento.row;

    switch (evento.actionId) {
      case 'verDetalle':
        this.abrirModalDetalle(apoderado);
        break;
      case 'editar':
        this.abrirModalEditar(apoderado);
        break;
      case 'activar':
        this.apoderadoService.activar(apoderado.id).subscribe(() => this.cargarApoderados());
        break;
      case 'desactivar':
        this.apoderadoService.desactivar(apoderado.id).subscribe(() => this.cargarApoderados());
        break;
    }
  }
  onGuardar(valores: Record<string, any>): void {
    const request = {
      tipoDocumento: valores['tipoDocumento'],
      numeroDocumento: valores['numeroDocumento'],
      nombres: valores['nombres'],
      apellidos: valores['apellidos'],
      telefono: valores['telefono'] || undefined,
      email: valores['email'] || undefined,
      direccion: valores['direccion'] || undefined
    };

    const accion$ = this.apoderadoEditando
      ? this.apoderadoService.actualizar(this.apoderadoEditando.id, request)
      : this.apoderadoService.crear(request);

    accion$.subscribe({
      next: () => {
        this.modalAbierto.set(false);
        this.cargarApoderados();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error');
      }
    });
  }
}