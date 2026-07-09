import React, { useState, useEffect } from 'react';
import type { Question, LikertValue } from '../../../types';
import { SCALE_OPTIONS } from '../../../types';

interface QuestionCardProps {
  question: Question;
  currentIndex: number;
  totalQuestions: number;
  onAnswer: (valor: LikertValue) => void;
  selectedValue?: LikertValue;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  currentIndex,
  totalQuestions,
  onAnswer,
  selectedValue
}) => {
  const [selected, setSelected] = useState<LikertValue | null>(
    selectedValue || null
  );

  // 👇 ESTO ES CLAVE: Sincroniza cuando cambia la pregunta o el valor seleccionado
  useEffect(() => {
    setSelected(selectedValue || null);
  }, [selectedValue, question.id]); // 👈 Depende de question.id para detectar cambio de pregunta

  const handleSelect = (value: LikertValue) => {
    setSelected(value);
    onAnswer(value);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10 animate-fadeIn">
      {/* Encabezado de la pregunta */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <span className="inline-flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-700 rounded-full font-bold text-sm">
            {currentIndex + 1}
          </span>
          <span className="text-sm text-gray-500">
            Pregunta {currentIndex + 1} de {totalQuestions}
          </span>
        </div>
        
        <h3 className="text-xl md:text-2xl font-semibold text-gray-800 leading-relaxed">
          {question.text}
        </h3>
      </div>

      {/* Opciones de respuesta */}
      <div className="space-y-3">
        {SCALE_OPTIONS.map((option) => (
          <button
            key={option.value}
            onClick={() => handleSelect(option.value)}
            className={`
              w-full text-left px-6 py-4 rounded-xl border-2 transition-all duration-200
              flex items-center gap-4 group
              ${selected === option.value 
                ? 'border-blue-600 bg-blue-50 shadow-md shadow-blue-100' 
                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }
            `}
          >
            <span className="text-2xl">{option.emoji}</span>
            <div className="flex-1">
              <span className="font-medium text-gray-800">
                 {option.label}
              </span>
            </div>
            {selected === option.value && (
              <span className="text-blue-600 text-xl">✓</span>
            )}
          </button>
        ))}
      </div>

      {/* Indicador de progreso */}
      <div className="mt-8 pt-6 border-t border-gray-100">
        <div className="flex justify-between items-center text-sm text-gray-500">
          <span>
            {selected ? '✅ Respuesta seleccionada' : '👆 Selecciona una opción'}
          </span>
          <span className="font-medium">
            {currentIndex + 1} / {totalQuestions}
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;