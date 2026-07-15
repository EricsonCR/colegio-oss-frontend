export type EstadoUsuario = 'ACTIVO' | 'INACTIVO' | 'BLOQUEADO' | 'PENDIENTE';

export interface Usuario {
    id: number;
    username: string;
    email: string;
    nombreCompleto: string;
    estado: EstadoUsuario;
    rol: string | null;
    rolSolicitado: string | null;
}

export interface AprobarUsuarioRequest {
    rolId?: number;
}

export interface CambiarRolRequest {
    rolId: number;
}