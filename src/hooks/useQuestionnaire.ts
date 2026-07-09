import { useState, useEffect } from 'react';
import api from '../services/api';
import type { 
  User, 
  UserRegistrationData, 
  Question, 
  Answer, 
  LikertValue,
  ResponseBatch,
  Step 
} from '../types';

interface UseQuestionnaireReturn {
  user: User | null;
  questions: Question[];
  currentIndex: number;
  answers: Answer;
  loading: boolean;
  error: string | null;
  isComplete: boolean;
  step: Step;
  totalQuestions: number;
  registerUser: (data: UserRegistrationData) => Promise<User>;
  saveAnswer: (questionId: number, valor: LikertValue) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  setStep: (step: Step) => void;
  goToQuestion: (index: number) => void;
  setCurrentIndex: (index: number) => void;
  finishQuestionnaire: () => Promise<void>;
}

export const useQuestionnaire = (): UseQuestionnaireReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Answer>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState<boolean>(false);
  const [step, setStep] = useState<Step>('registration');

  // Cargar preguntas
  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const data = await api.getQuestions();
        setQuestions(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar preguntas');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  // Registrar usuario
  const registerUser = async (data: UserRegistrationData): Promise<User> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.registerUser(data);
      setUser(response);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al registrar usuario';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Guardar respuesta
  const saveAnswer = (questionId: number, valor: LikertValue) => {
    console.log('💾 Guardando respuesta:', { questionId, valor });
    setAnswers(prev => {
      const newAnswers = { ...prev, [questionId]: valor };
      console.log('📦 Nuevo estado answers:', newAnswers);
      return newAnswers;
    });
  };

  // Ir a siguiente pregunta - SIN validación
  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  // Finalizar cuestionario
  const finishQuestionnaire = async () => {
    console.log('🏁 Finalizando cuestionario...');
    console.log('📦 Answers:', answers);
    
    if (!user) {
      setError('Usuario no registrado');
      return;
    }

    // Verificar que todas las preguntas estén respondidas
    const allAnswered = questions.every(q => answers[q.id] !== undefined);
    if (!allAnswered) {
      const total = questions.length;
      const answered = Object.keys(answers).length;
      setError(`Faltan ${total - answered} preguntas por responder`);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const respuestas: ResponseBatch[] = Object.entries(answers).map(([questionId, valor]) => ({
        questionId: parseInt(questionId),
        valor: valor as LikertValue
      }));

      console.log('📤 Enviando respuestas:', respuestas);
      await api.submitResponses(user.id, respuestas);
      setIsComplete(true);
      setStep('results');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al enviar respuestas';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Ir a pregunta anterior
  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  // Ir a una pregunta específica
  const goToQuestion = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentIndex(index);
    }
  };

  return {
    user,
    questions,
    currentIndex,
    answers,
    loading,
    error,
    isComplete,
    step,
    totalQuestions: questions.length,
    registerUser,
    saveAnswer,
    nextQuestion,
    prevQuestion,
    setStep,
    goToQuestion,
    setCurrentIndex,
    finishQuestionnaire
  };
};