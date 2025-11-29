import React, { useState } from 'react';
import { Key, ExternalLink } from 'lucide-react';

interface ApiKeyModalProps {
  onSave: (key: string) => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onSave }) => {
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim()) {
      onSave(key.trim());
    }
  };

  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4">
      <div className="bg-zinc-900 border border-green-800 rounded-lg shadow-[0_0_50px_rgba(34,197,94,0.15)] max-w-md w-full p-6">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 bg-green-900/30 rounded-full flex items-center justify-center mb-4 border border-green-700">
            <Key className="w-6 h-6 text-green-400" />
          </div>
          <h2 className="text-xl font-bold text-green-400 tracking-wider">AUTHENTICATION REQUIRED</h2>
          <p className="text-zinc-400 text-sm text-center mt-2">
            Enter your Google Gemini API Key to activate the NeuroCode Interface.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Paste your API Key here..."
              className="w-full bg-black border border-green-800 rounded px-4 py-3 text-green-300 placeholder-zinc-700 focus:outline-none focus:border-green-500 font-mono transition-colors"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={!key.trim()}
            className="w-full bg-green-700 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded transition-all flex items-center justify-center gap-2"
          >
             INITIALIZE SYSTEM
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-zinc-800 flex justify-center">
          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-zinc-500 hover:text-green-400 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Get a free Gemini API Key
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;