import axios from 'axios';
import type  { 
  User, 
  UserRegistrationData, 
  Question, 
  Response, 
  ResponseBatch,
  UserStats 
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const api = {
  // Registrar usuario
  registerUser: async (data: UserRegistrationData): Promise<User> => {
    const response = await apiClient.post<User>('/api/users', data);
    return response.data;
  },

  // Obtener preguntas
  getQuestions: async (): Promise<Question[]> => {
    const response = await apiClient.get<Question[]>('/api/questions');
    return response.data;
  },

  // Enviar respuestas (batch)
  submitResponses: async (userId: string, respuestas: ResponseBatch[]): Promise<{ message: string; count: number }> => {
    const response = await apiClient.post<{ message: string; count: number }>('/api/responses/batch', {
      userId,
      respuestas
    });
    return response.data;
  },

  // Obtener respuestas del usuario
  getUserResponses: async (userId: string): Promise<Response[]> => {
    const response = await apiClient.get<Response[]>(`/api/users/${userId}/responses`);
    return response.data;
  },

  // Obtener estadísticas
  getUserStats: async (userId: string): Promise<UserStats> => {
    const response = await apiClient.get<UserStats>(`/api/users/${userId}/stats`);
    return response.data;
  }
};

export default api;