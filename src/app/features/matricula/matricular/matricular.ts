import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EstudianteService } from '../../../core/services/estudiante';
import { ApoderadoService } from '../../../core/services/apoderado';
import { MatricularService } from '../../../core/services/matricular';
import { Estudiante, EstudianteRequest } from '../../../core/interfaces/estudiante';
import { Apoderado, ApoderadoRequest } from '../../../core/interfaces/estudiante';
import { MatricularRequest, Nivel, TipoMatricula } from '../../../core/interfaces/matricula';

type Paso = 1 | 2 | 3;

@Component({
  selector: 'app-matricular',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './matricular.html',
  styleUrl: './matricular.css'
})
export class Matricular {

  pasoActual = signal<Paso>(1);
  enviando = signal(false);
  errorGeneral = signal<string | null>(null);
  matriculaExitosa = signal(false);

  // ---------- Paso 1: Estudiante ----------
  documentoEstudiante = '';
  buscandoEstudiante = signal(false);
  estudianteEncontrado: Estudiante | null = null;
  mostrarFormEstudianteNuevo = signal(false);
  errorBusquedaEstudiante = signal<string | null>(null);

  formEstudiante: EstudianteRequest = this.formEstudianteVacio();

  // ---------- Paso 2: Apoderado ----------
  documentoApoderado = '';
  buscandoApoderado = signal(false);
  apoderadoEncontrado: Apoderado | null = null;
  mostrarFormApoderadoNuevo = signal(false);
  errorBusquedaApoderado = signal<string | null>(null);
  parentescoExistente = signal(false);
  parentesco = '';

  formApoderado: ApoderadoRequest = this.formApoderadoVacio();

  // ---------- Paso 3: Datos de matrícula ----------
  periodo = new Date().getFullYear();
  nivel: Nivel | '' = '';
  grado: number | null = null;
  seccion = '';
  fechaMatricula = this.hoyISO();
  tipoMatricula: TipoMatricula | '' = '';

  constructor(
    private estudianteService: EstudianteService,
    private apoderadoService: ApoderadoService,
    private matricularService: MatricularService,
    private router: Router
  ) { }

  private formEstudianteVacio(): EstudianteRequest {
    return {
      tipoDocumento: 'DNI',
      numeroDocumento: '',
      nombres: '',
      apellidos: '',
      fechaNacimiento: '',
      genero: 'MASCULINO',
      direccion: ''
    };
  }

  private formApoderadoVacio(): ApoderadoRequest {
    return {
      tipoDocumento: 'DNI',
      numeroDocumento: '',
      nombres: '',
      apellidos: '',
      telefono: '',
      email: '',
      direccion: ''
    };
  }

  private hoyISO(): string {
    return new Date().toISOString().split('T')[0];
  }

  // ---------- Navegación entre pasos ----------

  irAPaso2(): void {
    if (!this.estudianteEncontrado && !this.mostrarFormEstudianteNuevo()) {
      this.errorBusquedaEstudiante.set('Busca un estudiante o registra uno nuevo antes de continuar');
      return;
    }
    if (this.mostrarFormEstudianteNuevo() && !this.formularioEstudianteValido()) {
      this.errorBusquedaEstudiante.set('Completa todos los campos obligatorios del estudiante');
      return;
    }

    // Reinicia el estado del apoderado cada vez que se entra al Paso 2
    this.documentoApoderado = '';
    this.apoderadoEncontrado = null;
    this.mostrarFormApoderadoNuevo.set(false);
    this.formApoderado = this.formApoderadoVacio();
    this.parentesco = '';
    this.errorBusquedaApoderado.set(null);

    this.pasoActual.set(2);
  }

  irAPaso3(): void {
    if (!this.apoderadoEncontrado && !this.mostrarFormApoderadoNuevo()) {
      this.errorBusquedaApoderado.set('Busca un apoderado o registra uno nuevo antes de continuar');
      return;
    }
    if (this.mostrarFormApoderadoNuevo() && !this.formularioApoderadoValido()) {
      this.errorBusquedaApoderado.set('Completa todos los campos obligatorios del apoderado');
      return;
    }
    if (!this.parentesco.trim()) {
      this.errorBusquedaApoderado.set('Indica el parentesco con el estudiante');
      return;
    }
    this.pasoActual.set(3);
  }

  volverPaso(paso: Paso): void {
    this.pasoActual.set(paso);
  }

  formularioEstudianteValido(): boolean {
    return !!(this.formEstudiante.numeroDocumento && this.formEstudiante.nombres &&
      this.formEstudiante.apellidos && this.formEstudiante.fechaNacimiento && this.formEstudiante.genero);
  }

  formularioApoderadoValido(): boolean {
    return !!(this.formApoderado.numeroDocumento && this.formApoderado.nombres && this.formApoderado.apellidos);
  }

  // ---------- Paso 1: Buscar / crear estudiante ----------

  buscarEstudiante(): void {
    if (!this.documentoEstudiante.trim()) return;

    this.buscandoEstudiante.set(true);
    this.errorBusquedaEstudiante.set(null);
    this.estudianteEncontrado = null;
    this.mostrarFormEstudianteNuevo.set(false);

    this.estudianteService.buscarPorDocumento(this.documentoEstudiante.trim()).subscribe({
      next: (response) => {
        this.estudianteEncontrado = response.data;
        this.buscandoEstudiante.set(false);
      },
      error: () => {
        this.buscandoEstudiante.set(false);
        this.mostrarFormEstudianteNuevo.set(true);
        this.formEstudiante = this.formEstudianteVacio();
        this.formEstudiante.numeroDocumento = this.documentoEstudiante.trim();
      }
    });
  }

  cambiarEstudiante(): void {
    this.estudianteEncontrado = null;
    this.mostrarFormEstudianteNuevo.set(false);
    this.documentoEstudiante = '';
  }

  // ---------- Paso 2: Buscar / crear apoderado ----------

  buscarApoderado(): void {
    if (!this.documentoApoderado.trim()) return;

    this.buscandoApoderado.set(true);
    this.errorBusquedaApoderado.set(null);
    this.apoderadoEncontrado = null;
    this.mostrarFormApoderadoNuevo.set(false);
    this.parentescoExistente.set(false);
    this.parentesco = '';

    this.apoderadoService.buscarPorDocumento(this.documentoApoderado.trim()).subscribe({
      next: (response) => {
        this.apoderadoEncontrado = response.data;
        this.buscandoApoderado.set(false);
        this.verificarRelacionExistente();
      },
      error: () => {
        this.buscandoApoderado.set(false);
        this.mostrarFormApoderadoNuevo.set(true);
        this.formApoderado = this.formApoderadoVacio();
        this.formApoderado.numeroDocumento = this.documentoApoderado.trim();
      }
    });
  }

  private verificarRelacionExistente(): void {
    const estudianteId = this.estudianteEncontrado?.id;
    if (!estudianteId || !this.apoderadoEncontrado) return;

    this.estudianteService.listarApoderados(estudianteId).subscribe({
      next: (response) => {
        const relacion = response.data.find(a => a.apoderado.id === this.apoderadoEncontrado!.id);
        if (relacion) {
          this.parentesco = relacion.parentesco;
          this.parentescoExistente.set(true);
        }
      },
      error: () => { }
    });
  }

  cambiarApoderado(): void {
    this.apoderadoEncontrado = null;
    this.mostrarFormApoderadoNuevo.set(false);
    this.documentoApoderado = '';
  }

  // ---------- Envío final ----------

  formularioMatriculaValido(): boolean {
    return !!(this.nivel && this.grado && this.seccion.trim() && this.fechaMatricula && this.tipoMatricula);
  }

  confirmarMatricula(): void {
    if (!this.formularioMatriculaValido()) {
      this.errorGeneral.set('Completa todos los datos de matrícula');
      return;
    }

    this.errorGeneral.set(null);
    this.enviando.set(true);

    const request: MatricularRequest = {
      apoderados: [
        {
          apoderadoId: this.apoderadoEncontrado?.id,
          apoderadoNuevo: this.mostrarFormApoderadoNuevo() ? this.formApoderado : undefined,
          parentesco: this.parentesco.trim(),
          esPrincipal: true
        }
      ],
      periodo: this.periodo,
      nivel: this.nivel as Nivel,
      grado: this.grado!,
      seccion: this.seccion.trim(),
      fechaMatricula: this.fechaMatricula,
      tipoMatricula: this.tipoMatricula as TipoMatricula
    };

    if (this.mostrarFormEstudianteNuevo()) {
      request.estudianteNuevo = this.formEstudiante;
    } else {
      request.estudianteId = this.estudianteEncontrado!.id;
    }

    this.matricularService.matricular(request).subscribe({
      next: () => {
        this.enviando.set(false);
        this.matriculaExitosa.set(true);
      },
      error: (err) => {
        this.enviando.set(false);
        this.errorGeneral.set(err.error?.message || 'Ocurrió un error al matricular');
      }
    });
  }

  nombreEstudianteResumen(): string {
    if (this.mostrarFormEstudianteNuevo()) {
      return `${this.formEstudiante.nombres} ${this.formEstudiante.apellidos}`;
    }
    return `${this.estudianteEncontrado?.nombres} ${this.estudianteEncontrado?.apellidos}`;
  }

  nombreApoderadoResumen(): string {
    if (this.mostrarFormApoderadoNuevo()) {
      return `${this.formApoderado.nombres} ${this.formApoderado.apellidos}`;
    }
    return `${this.apoderadoEncontrado?.nombres} ${this.apoderadoEncontrado?.apellidos}`;
  }

  irAEstudiantes(): void {
    this.router.navigate(['/estudiantes']);
  }

  irAMatriculas(): void {
    this.router.navigate(['/matriculas']);
  }

  matricularOtro(): void {
    this.pasoActual.set(1);
    this.matriculaExitosa.set(false);
    this.documentoEstudiante = '';
    this.estudianteEncontrado = null;
    this.mostrarFormEstudianteNuevo.set(false);
    this.formEstudiante = this.formEstudianteVacio();
    this.documentoApoderado = '';
    this.apoderadoEncontrado = null;
    this.mostrarFormApoderadoNuevo.set(false);
    this.formApoderado = this.formApoderadoVacio();
    this.parentesco = '';
    this.nivel = '';
    this.grado = null;
    this.seccion = '';
    this.tipoMatricula = '';
  }
}