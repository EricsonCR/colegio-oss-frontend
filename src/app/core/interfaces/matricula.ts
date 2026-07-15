export type Nivel = 'INICIAL' | 'PRIMARIA' | 'SECUNDARIA';
export type TipoMatricula = 'INGRESANTE' | 'PROMOVIDO' | 'REPITENTE' | 'TRASLADO';
export type EstadoMatricula = 'ACTIVA' | 'RETIRADA' | 'TRASLADADA';

export interface EstudianteResumen {
    id: number;
    tipoDocumento: string;
    numeroDocumento: string;
    nombres: string;
    apellidos: string;
    activo: boolean;
}

export interface ApoderadoAsignadoResumen {
    apoderado: {
        id: number;
        numeroDocumento: string;
        nombres: string;
        apellidos: string;
    };
    parentesco: string;
    esPrincipal: boolean;
}

export interface Matricula {
    id: number;
    estudiante: EstudianteResumen;
    periodo: number;
    nivel: Nivel;
    grado: number;
    seccion: string;
    fechaMatricula: string;
    tipoMatricula: TipoMatricula;
    estado: EstadoMatricula;
    apoderados: ApoderadoAsignadoResumen[];
}

export interface EstudianteNuevoRequest {
    tipoDocumento: string;
    numeroDocumento: string;
    nombres: string;
    apellidos: string;
    fechaNacimiento: string;
    genero: string;
    direccion?: string;
}

export interface ApoderadoNuevoRequest {
    tipoDocumento: string;
    numeroDocumento: string;
    nombres: string;
    apellidos: string;
    telefono?: string;
    email?: string;
    direccion?: string;
}

export interface ApoderadoAsignacionRequest {
    apoderadoId?: number;
    apoderadoNuevo?: ApoderadoNuevoRequest;
    parentesco: string;
    esPrincipal: boolean;
}

export interface MatricularRequest {
    estudianteId?: number;
    estudianteNuevo?: EstudianteNuevoRequest;
    apoderados: ApoderadoAsignacionRequest[];
    periodo: number;
    nivel: Nivel;
    grado: number;
    seccion: string;
    fechaMatricula: string;
    tipoMatricula: TipoMatricula;
}

export interface MatriculaRequest {
    nivel: Nivel;
    grado: number;
    seccion: string;
    fechaMatricula: string;
    tipoMatricula: TipoMatricula;
}