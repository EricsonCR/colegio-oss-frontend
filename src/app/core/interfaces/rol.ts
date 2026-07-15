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