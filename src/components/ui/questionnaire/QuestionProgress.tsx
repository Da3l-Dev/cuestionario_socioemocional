import React from 'react';
import ProgressBar from '../common/ProgressBar';

interface QuestionProgressProps {
  current: number;
  total: number;
  answered: number;
}

const QuestionProgress: React.FC<QuestionProgressProps> = ({
  current,
  total,
  answered
}) => {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 sticky top-4 z-10">
      <ProgressBar current={current} total={total} />
      <div className="flex justify-between mt-2 text-xs text-gray-500">
        <span>Preguntas respondidas: {answered}</span>
        <span>Restantes: {total - answered}</span>
      </div>
    </div>
  );
};

export default QuestionProgress;