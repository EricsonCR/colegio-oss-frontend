import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface SelectOption {
  value: number;
  label: string;
}

@Component({
  selector: 'app-select-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './select-modal.html',
  styleUrl: './select-modal.css'
})
export class SelectModal {

  @Input() titulo = '';
  @Input() mensaje = '';
  @Input() options: SelectOption[] = [];
  @Input() valorInicial: number | null = null;
  @Input() textoConfirmar = 'Confirmar';

  @Output() confirmar = new EventEmitter<number>();
  @Output() cancelar = new EventEmitter<void>();

  seleccionado = signal<number | null>(null);

  ngOnInit(): void {
    this.seleccionado.set(this.valorInicial);
  }

  onConfirmar(): void {
    if (this.seleccionado() != null) {
      this.confirmar.emit(this.seleccionado()!);
    }
  }

  onCancelar(): void {
    this.cancelar.emit();
  }
}