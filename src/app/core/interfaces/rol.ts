export interface Permiso {
    id: number;
    codigo: string;
    descripcion: string;
    activo: boolean;
}

export interface PermisoRequest {
    codigo: string;
    descripcion: string;
}

export interface Rol {
    id: number;
    nombre: string;
    descripcion: string;
    activo: boolean;
    permisos?: Permiso[];
}

export interface RolRequest {
    nombre: string;
    descripcion: string;
}

export interface AsignarPermisosRequest {
    permisoIds: number[];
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