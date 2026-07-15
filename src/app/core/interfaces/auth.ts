export type TipoDocumento = 'DNI' | 'CE';
export type RolSolicitado = 'ESTUDIANTE' | 'DOCENTE' | 'APODERADO';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  nombreCompleto: string;
  rolSolicitado: RolSolicitado;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
}


export interface AuthResponse {
  token: string;
  refreshToken: string;
  rol: string;
  nombreCompleto: string;
  permisos: string[];
}

export interface ControllerResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  nuevaPassword: string;
}