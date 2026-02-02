
import React from 'react';
import { ButtonType } from '../types';

interface NumberButtonProps {
  number: number;
  type: ButtonType;
  onClick: (n: number) => void;
}

const NumberButton: React.FC<NumberButtonProps> = ({ number, type, onClick }) => {
  const getStyles = () => {
    switch (type) {
      case ButtonType.SELECTED:
        return 'bg-orange-500 border-orange-400 text-white shadow-[0_0_15px_rgba(249,115,22,0.5)]';
      case ButtonType.PREDICTED:
        return 'bg-green-600 border-green-500 text-white shadow-[0_0_10px_rgba(22,163,74,0.4)]';
      case ButtonType.ELIMINATED:
        return 'bg-red-600 border-red-500 text-white opacity-90';
      default:
        return 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:bg-slate-700';
    }
  };

  return (
    <button
      onClick={() => onClick(number)}
      className={`
        w-[50px] h-[50px] 
        flex items-center justify-center 
        text-lg font-bold rounded-lg 
        border-2 transition-all duration-200
        ${getStyles()}
      `}
    >
      {number.toString().padStart(2, '0')}
    </button>
  );
};

export default NumberButton;
