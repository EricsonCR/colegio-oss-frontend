import { Component, EventEmitter, Input, Output, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormField } from '../../interfaces/form-modal';

@Component({
  selector: 'app-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './form-modal.html',
  styleUrl: './form-modal.css'
})
export class FormModal implements OnInit {

  @Input() titulo = '';
  @Input() fields: FormField[] = [];
  @Input() valoresIniciales: Record<string, any> = {};
  @Input() textoConfirmar = 'Guardar';

  @Output() confirmar = new EventEmitter<Record<string, any>>();
  @Output() cancelar = new EventEmitter<void>();

  valores = signal<Record<string, any>>({});

  ngOnInit(): void {
    const iniciales: Record<string, any> = {};
    this.fields.forEach(f => {
      iniciales[f.key] = this.valoresIniciales[f.key] ?? '';
    });
    this.valores.set(iniciales);
  }

  actualizarValor(key: string, valor: string): void {
    this.valores.set({ ...this.valores(), [key]: valor });
  }

  get formularioValido(): boolean {
    return this.fields
      .filter(f => f.required)
      .every(f => (this.valores()[f.key] ?? '').toString().trim() !== '');
  }

  onConfirmar(): void {
    if (this.formularioValido) {
      this.confirmar.emit(this.valores());
    }
  }

  onCancelar(): void {
    this.cancelar.emit();
  }
}