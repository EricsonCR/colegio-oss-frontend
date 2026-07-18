export interface Curso {
    id: number;
    codigo: string;
    nombre: string;
    activo: boolean;
}

export interface CursoRequest {
    codigo: string;
    nombre: string;
}

export type NivelAcademico = 'INICIAL' | 'PRIMARIA' | 'SECUNDARIA';

export interface Aula {
    id: number;
    periodo: number;
    nivel: NivelAcademico;
    grado: number;
    seccion: string;
    activo: boolean;
}

export interface AulaRequest {
    periodo: number;
    nivel: NivelAcademico;
    grado: number;
    seccion: string;
}

export interface AulaCurso {
    id: number;
    aula: Aula;
    curso: Curso;
    horasSemana: number | null;
    activo: boolean;
}

export interface AulaCursoRequest {
    aulaId: number;
    cursoId: number;
    horasSemana?: number;
}

export interface DocenteResumen {
    id: number;
    username: string;
    nombreCompleto: string;
}

export interface DocenteCurso {
    id: number;
    aulaCurso: AulaCurso;
    usuarioId: number;
    docenteNombre: string;
    activo: boolean;
}

export interface DocenteCursoRequest {
    aulaCursoId: number;
    usuarioId: number;
}

export interface EvaluacionCatalogo {
    id: number;
    codigo: string;
    nombre: string;
    activo: boolean;
}

export interface CursoEvaluacion {
    id: number;
    aulaCursoId: number;
    bimestre: number;
    evaluacion: EvaluacionCatalogo;
    nombre: string | null;
    porcentaje: number;
    fechaInicio: string | null;
    fechaFin: string | null;
    activo: boolean;
}

export interface CursoEvaluacionRequest {
    aulaCursoId: number;
    bimestre: number;
    evaluacionId: number;
    nombre?: string;
    porcentaje: number;
    fechaInicio?: string;
    fechaFin?: string;
}