// client/src/App.tsx

import { useQuestionnaire } from './hooks/useQuestionnaire';  // 👈 Sin 'type'
import Layout from './components/ui/layout/Layout';
import UserRegistration from './components/ui/registration/UserRegistration';
import QuestionCard from './components/ui/questionnaire/QuestionCard';
import QuestionProgress from './components/ui/questionnaire/QuestionProgress';
import ResultsScreen from './components/ui/results/ResultsScreen';
import LoadingSpinner from './components/ui/common/LoadingSpinner';
import Button from './components/ui/common/Button';
import type { LikertValue } from './types';  // 👈 Con 'type' porque es un tipo
import './main.css';

function App() {
  const {
    user,
    questions,
    currentIndex,
    answers,
    loading,
    error,
    isComplete,
    step,
    totalQuestions,
    registerUser,
    saveAnswer,
    nextQuestion,
    prevQuestion,
    setStep,
    finishQuestionnaire,
  } = useQuestionnaire();

  const handleRegister = async (data: any) => {
    try {
      await registerUser(data);
      setStep('questionnaire');
    } catch (err) {
      console.error('Error al registrar:', err);
    }
  };

  const handleAnswer = (valor: LikertValue) => {
    const currentQuestion = questions[currentIndex];
    if (currentQuestion) {
      saveAnswer(currentQuestion.id, valor);
    }
  };

  const handleNext = () => {
    if (currentIndex === totalQuestions - 1) {
      finishQuestionnaire();
    } else {
      nextQuestion();
    }
  };

  // Mostrar error si existe
  if (error) {
    return (
      <Layout>
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-600 font-medium">❌ {error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 text-blue-600 hover:text-blue-800 underline"
          >
            Reintentar
          </button>
        </div>
      </Layout>
    );
  }

  // Estado de carga
  if (loading && step === 'registration') {
    return (
      <Layout>
        <LoadingSpinner message="Cargando cuestionario..." />
      </Layout>
    );
  }

  // Pantalla de registro
  if (step === 'registration') {
    return (
      <Layout>
        <UserRegistration onSubmit={handleRegister} loading={loading} />
      </Layout>
    );
  }

  // Pantalla del cuestionario
// Pantalla del cuestionario
if (step === 'questionnaire' && questions.length > 0) {
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round((answeredCount / totalQuestions) * 100);

  // 👇 Obtén la respuesta actual
    const currentAnswer = currentQuestion 
    ? (answers[currentQuestion.id] as LikertValue | undefined)
    : undefined;

  return (
    <Layout showProgress progress={progress}>
      <div className="space-y-6">
        <QuestionProgress 
          current={answeredCount} 
          total={totalQuestions} 
          answered={answeredCount}
        />

        {currentQuestion && (
          <QuestionCard
            question={currentQuestion}
            currentIndex={currentIndex}
            totalQuestions={totalQuestions}
            onAnswer={handleAnswer}
            selectedValue={currentAnswer} 
          />
        )}

        {/* Navegación */}
        <div className="flex justify-between items-center gap-4">
          <Button
            variant="secondary"
            size="md"
            onClick={prevQuestion}
            disabled={currentIndex === 0}
            icon="←"
          >
            Anterior
          </Button>
          
          <div className="text-sm text-gray-500">
            {currentIndex + 1} de {totalQuestions}
          </div>

          <Button
            variant="gradient"
            size="md"
            onClick={handleNext}
            disabled={currentAnswer === undefined} // ✅ TAMBIÉN CORREGIDO
            icon={currentIndex === totalQuestions - 1 ? '🎯' : '→'}
          >
            {currentIndex === totalQuestions - 1 ? 'Finalizar' : 'Siguiente'}
          </Button>
        </div>
      </div>
    </Layout>
  );
}

  // Pantalla de resultados
  if (step === 'results') {
    return (
      <Layout>
        <ResultsScreen 
          user={user} 
          answers={answers} 
          totalQuestions={totalQuestions}
        />
      </Layout>
    );
  }

  return null;
}

export default App;