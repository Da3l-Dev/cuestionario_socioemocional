// Tipos de usuario
export interface User {
  id: string;
  curp: string;
  nombreCompleto: string;
  cct: string;
  email?: string;
  telefono?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserRegistrationData {
  curp: string;
  nombreCompleto: string;
  cct: string;
  email?: string;
  telefono?: string;
}

// Tipos de preguntas
export interface Question {
  id: number;
  text: string;
  order: number;
  dimension?: string;
  createdAt: string;
  updatedAt: string;
}

// Tipos de respuestas
export interface Response {
  id: number;
  userId: string;
  questionId: number;
  valor: number;
  createdAt: string;
}

export interface ResponseBatch {
  questionId: number;
  valor: number;
}

export interface Answer {
  [questionId: number]: number;
}

// Tipos de sesión
export interface Session {
  id: string;
  userId: string;
  fechaInicio: string;
  fechaFin?: string;
  estado: 'iniciado' | 'completado' | 'abandonado';
  createdAt: string;
  updatedAt: string;
}

// Tipos de estadísticas
export interface Stats {
  dimension: string;
  puntuacion: string;
  total: number;
  preguntasRespondidas: number;
}

export interface UserStats {
  usuario: string;
  curp: string;
  estadisticas: Stats[];
}

// Tipos de estado del cuestionario
export type Step = 'registration' | 'questionnaire' | 'results';

// Tipos de escala Likert
export type LikertValue = 0 | 1 | 2 | 3 | 4 ;

// del 0 al 4
export const LIKERT_LABELS: Record<LikertValue, string> = {
  0: 'Nada de acuerdo',
  1: 'Algo de acuerdo',
  2: 'Bastante de acuerdo',
  3: 'Muy de acuerdo',
  4: 'Totalmente de acuerdo'
};

export const LIKERT_EMOJIS: Record<LikertValue, string> = {
  0: '😔',
  1: '😕',
  2: '🙂',
  3: '😊',
  4: '🤩'
};

export interface ScaleOption {
  value: LikertValue;
  label: string;
  emoji: string;
}

export const SCALE_OPTIONS: ScaleOption[] = [
  { value: 0, label: 'Nada de acuerdo', emoji: '😔' },
  { value: 1, label: 'Algo de acuerdo', emoji: '😕' },
  { value: 2, label: 'Bastante de acuerdo', emoji: '🙂' },
  { value: 3, label: 'Muy de acuerdo', emoji: '😊' },
  { value: 4, label: 'Totalmente de acuerdo', emoji: '🤩' }
];