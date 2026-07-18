export interface AulaResumen {
    id: number;
    periodo: number;
    nivel: string;
    grado: number;
    seccion: string;
}

export interface CursoResumen {
    id: number;
    codigo: string;
    nombre: string;
}

export interface AulaCursoResponse {
    id: number;
    aula: AulaResumen;
    curso: CursoResumen;
    horasSemana: number | null;
    activo: boolean;
}

export interface DocenteCursoResponse {
    id: number;
    aulaCurso: AulaCursoResponse;
    usuarioId: number;
    docenteNombre: string;
    activo: boolean;
}

export interface EvaluacionResumen {
    id: number;
    codigo: string;
    nombre: string;
}

export interface CursoEvaluacionResponse {
    id: number;
    aulaCursoId: number;
    bimestre: number;
    evaluacion: EvaluacionResumen;
    nombre: string;
    porcentaje: number;
    fechaInicio: string | null;
    fechaFin: string | null;
    activo: boolean;
}

export interface ConsolidadoNotaItem {
    matriculaId: number;
    estudianteNombre: string;
    estudianteDocumento: string;
    notaId: number | null;
    valor: number | null;
    observacion: string | null;
    tieneNota: boolean;
}

export interface ConsolidadoNotaResponse {
    cursoEvaluacionId: number;
    componenteNombre: string;
    porcentaje: number;
    bimestre: number;
    cursoNombre: string;
    aulaDescripcion: string;
    estudiantes: ConsolidadoNotaItem[];
}

export interface NotaRequest {
    cursoEvaluacionId: number;
    matriculaId: number;
    valor: number;
    observacion?: string;
}