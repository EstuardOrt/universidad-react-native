export interface Facultad {
  id?: number;
  nombre: string;
  siglas: string;
  nombreDecano: string;
  telefono: string;
  correo: string;
}

export interface Carrera {
  id?: number;
  nombre: string;
  duracionAnios: number;
  facultad: { id: number };
}

export interface Titulo {
  nivelAcademico: string;
  nombreTitulo: string;
}

export interface Investigador {
  id?: number;
  nombres: string;
  apellidos: string;
  cui: string;
  correo: string;
  facultadId: number;
  areaCientifica: string;
  telefono: string;
  celular: string;
  direccion: string;
  municipioNacimiento?: string;
  departamentoNacimiento?: string;
  fechaNacimiento: string;
  titulos: Titulo[];
}

export interface Proyecto {
  id?: number;
  titulo: string;
  fechaRealizacion: string;
  duracion: string;
  facultadId: number;
  investigadorResponsableId: number;
  equipoTrabajo: { investigadorAsociadoId: number }[];
}
