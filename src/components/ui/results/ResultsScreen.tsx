import React from 'react';
import Button from '../common/Button';
import type { User, Answer } from '../../../types';

interface ResultsScreenProps {
  user: User | null;
  answers: Answer;
  totalQuestions: number;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({
  user,
  answers,
  totalQuestions
}) => {
  const answeredCount = Object.keys(answers).length;

  const handleRestart = () => {
    window.location.reload();
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10 text-center">
        {/* Icono de éxito */}
        <div className="inline-block p-6 bg-green-100 rounded-full mb-6">
          <span className="text-6xl">🎉</span>
        </div>
        
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          ¡Cuestionario Completado!
        </h2>
        <p className="text-gray-600 mb-6">
          Gracias por participar en este cuestionario de inteligencia emocional
        </p>

        {/* Resumen del usuario */}
        {user && (
          <div className="bg-gray-50 rounded-xl p-6 mb-8 text-left">
            <h3 className="font-semibold text-gray-700 mb-4">📋 Resumen de participación</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Nombre</span>
                <span className="font-medium">{user.nombreCompleto}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">CURP</span>
                <span className="font-medium font-mono text-xs">{user.curp}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">CCT</span>
                <span className="font-medium">{user.cct}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Preguntas respondidas</span>
                <span className="font-medium text-green-600">{answeredCount} de {totalQuestions}</span>
              </div>
            </div>
          </div>
        )}

        {/* Mensaje final */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <p className="text-blue-800 text-sm">
            💡 Tus respuestas han sido guardadas exitosamente. 
            Los resultados serán analizados para obtener tu perfil de inteligencia emocional.
          </p>
        </div>

        <Button
          variant="outline"
          size="lg"
          className="w-full"
          icon="🔄"
          onClick={handleRestart}
        >
          Iniciar otro cuestionario
        </Button>
      </div>
    </div>
  );
};

export default ResultsScreen;