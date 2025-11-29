
import React from 'react';
import { Quiz } from '../types';
import { Terminal, CheckCircle2, XCircle } from 'lucide-react';

interface QuizModalProps {
  quiz: Quiz;
  onAnswer: (index: number) => void;
}

const QuizModal: React.FC<QuizModalProps> = ({ quiz, onAnswer }) => {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border-2 border-green-500 rounded-lg shadow-[0_0_50px_rgba(34,197,94,0.3)] max-w-lg w-full overflow-hidden font-mono">
        {/* Header */}
        <div className="bg-green-900/20 p-4 border-b border-green-800 flex items-center gap-3">
          <Terminal className="w-6 h-6 text-green-400 animate-pulse" />
          <h2 className="text-xl font-bold text-green-400 tracking-wider">SECURITY CHALLENGE</h2>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6 text-green-100 text-lg leading-relaxed border-l-4 border-green-600 pl-4 py-2 bg-green-900/10">
            {quiz.question}
          </div>

          <div className="space-y-3">
            {quiz.options.map((option, index) => (
              <button
                key={index}
                onClick={() => onAnswer(index)}
                className="w-full text-left p-4 rounded border border-green-800 bg-black/50 hover:bg-green-900/30 hover:border-green-500 hover:text-green-300 hover:pl-6 transition-all duration-200 group flex items-center justify-between text-zinc-400"
              >
                <span className="flex items-center gap-3">
                  <span className="text-green-600 font-bold opacity-50 group-hover:opacity-100">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  {option}
                </span>
                <span className="opacity-0 group-hover:opacity-100 text-green-500">
                  &lt;SELECT&gt;
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-black text-center text-xs text-green-800 border-t border-green-900">
          NEURO_LINK SECURITY PROTOCOL // ANSWER TO PROCEED
        </div>
      </div>
    </div>
  );
};

export default QuizModal;
