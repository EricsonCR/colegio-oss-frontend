import { Component, EventEmitter, Output, computed, signal, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableColumn, TableAction, TableActionEvent } from '../../interfaces/data-table';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './data-table.html',
  styleUrl: './data-table.css'
})
export class DataTable {

  columns = input<TableColumn[]>([]);
  data = input<any[]>([]);
  actions = input<TableAction[]>([]);
  loading = input(false);
  itemsPorPagina = input(8);
  emptyMessage = input('No hay registros para mostrar');

  @Output() action = new EventEmitter<TableActionEvent>();

  busqueda = signal('');
  paginaActual = signal(1);
  columnaOrden = signal<string | null>(null);
  ordenAscendente = signal(true);
  menuAbiertoPara = signal<any | null>(null);

  datosFiltrados = computed(() => {
    const termino = this.busqueda().toLowerCase().trim();
    let resultado = [...this.data()];

    if (termino) {
      resultado = resultado.filter(row =>
        this.columns().some(col => {
          const valor = row[col.key];
          return valor != null && valor.toString().toLowerCase().includes(termino);
        })
      );
    }

    const colOrden = this.columnaOrden();
    if (colOrden) {
      resultado.sort((a, b) => {
        const valA = a[colOrden] ?? '';
        const valB = b[colOrden] ?? '';
        const comparacion = valA.toString().localeCompare(valB.toString(), undefined, { numeric: true });
        return this.ordenAscendente() ? comparacion : -comparacion;
      });
    }

    return resultado;
  });

  totalPaginas = computed(() => {
    return Math.max(1, Math.ceil(this.datosFiltrados().length / this.itemsPorPagina()));
  });

  datosPagina = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.itemsPorPagina();
    return this.datosFiltrados().slice(inicio, inicio + this.itemsPorPagina());
  });

  onBuscar(valor: string): void {
    this.busqueda.set(valor);
    this.paginaActual.set(1);
  }

  onOrdenar(column: TableColumn): void {
    if (!column.sortable) return;

    if (this.columnaOrden() === column.key) {
      this.ordenAscendente.set(!this.ordenAscendente());
    } else {
      this.columnaOrden.set(column.key);
      this.ordenAscendente.set(true);
    }
  }

  irAPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas()) {
      this.paginaActual.set(pagina);
    }
  }

  accionesVisibles(row: any): TableAction[] {
    return this.actions().filter(a => !a.visibleIf || a.visibleIf(row));
  }

  toggleMenu(row: any, event: MouseEvent): void {
    event.stopPropagation();
    this.menuAbiertoPara.set(this.menuAbiertoPara() === row ? null : row);
  }

  cerrarMenu(): void {
    this.menuAbiertoPara.set(null);
  }

  ejecutarAccion(actionId: string, row: any): void {
    this.cerrarMenu();
    this.action.emit({ actionId, row });
  }

  obtenerBadge(column: TableColumn, valor: string) {
    return column.badgeConfig?.[valor] ?? { color: '#555', bg: '#EEE' };
  }
}