export type TipoDocumento = 'DNI' | 'CE';
export type Genero = 'MASCULINO' | 'FEMENINO';

export interface Estudiante {
    id: number;
    tipoDocumento: TipoDocumento;
    numeroDocumento: string;
    nombres: string;
    apellidos: string;
    fechaNacimiento: string | null;
    genero: Genero | null;
    direccion: string | null;
    activo: boolean;
}

export interface EstudianteRequest {
    tipoDocumento: TipoDocumento;
    numeroDocumento: string;
    nombres: string;
    apellidos: string;
    fechaNacimiento: string;
    genero: Genero;
    direccion?: string;
}

export interface Apoderado {
    id: number;
    tipoDocumento: TipoDocumento;
    numeroDocumento: string;
    nombres: string;
    apellidos: string;
    telefono: string | null;
    email: string | null;
    direccion: string | null;
    activo: boolean;
}

export interface ApoderadoRequest {
    tipoDocumento: TipoDocumento;
    numeroDocumento: string;
    nombres: string;
    apellidos: string;
    telefono?: string;
    email?: string;
    direccion?: string;
}

export interface ApoderadoAsignado {
    apoderado: Apoderado;
    parentesco: string;
    esPrincipal: boolean;
}

export interface AsignarApoderadoRequest {
    apoderadoId: number;
    parentesco: string;
    esPrincipal: boolean;
}