import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal as TerminalIcon, Cpu, Trash2 } from 'lucide-react';
import { ChatMessage, MessageType, AIMod } from '../types';

interface TerminalProps {
  messages: ChatMessage[];
  mods: AIMod[];
  onSendMessage: (text: string) => void;
  onToggleMod: (id: string) => void;
  onDeleteMod: (id: string) => void;
  isLoading: boolean;
}

const Terminal: React.FC<TerminalProps> = ({ 
  messages, 
  mods, 
  onSendMessage, 
  onToggleMod, 
  onDeleteMod,
  isLoading 
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-black/90 text-green-400 font-mono border-l-2 border-green-800 shadow-[0_0_20px_rgba(0,255,0,0.1)]">
      {/* Header */}
      <div className="p-4 border-b border-green-800 flex items-center gap-2 bg-green-900/10">
        <TerminalIcon className="w-5 h-5" />
        <h2 className="font-bold text-lg tracking-wider">NEURO_LINK_V1</h2>
      </div>

      {/* Active Mods Panel */}
      <div className="p-4 border-b border-green-800 bg-black/50 max-h-48 overflow-y-auto">
        <h3 className="text-xs uppercase text-green-600 mb-2 flex items-center gap-2">
          <Cpu className="w-3 h-3" /> Active Modules
        </h3>
        {mods.length === 0 ? (
          <div className="text-sm text-green-800 italic">No logic modules installed.</div>
        ) : (
          <div className="space-y-2">
            {mods.map(mod => (
              <div key={mod.id} className="flex items-center justify-between bg-green-900/20 p-2 rounded border border-green-800/50">
                <div className="flex items-center gap-2 overflow-hidden">
                  <input 
                    type="checkbox" 
                    checked={mod.active}
                    onChange={() => onToggleMod(mod.id)}
                    className="accent-green-500 bg-black border-green-700 rounded-sm w-4 h-4 cursor-pointer"
                  />
                  <span className={`text-sm truncate ${mod.active ? 'text-green-300' : 'text-green-700 line-through'}`}>
                    {mod.name}
                  </span>
                </div>
                <button 
                  onClick={() => onDeleteMod(mod.id)}
                  className="text-green-700 hover:text-red-400 transition-colors p-1"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-green-800 scrollbar-track-black">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.type === MessageType.USER ? 'items-end' : 'items-start'}`}
          >
            <div 
              className={`max-w-[85%] p-3 rounded-lg text-sm whitespace-pre-wrap ${
                msg.type === MessageType.USER 
                  ? 'bg-green-900/30 text-green-100 border border-green-700' 
                  : msg.type === MessageType.SYSTEM 
                    ? 'text-yellow-400 italic text-xs'
                    : 'text-green-400'
              }`}
            >
              {msg.type === MessageType.AI && <span className="mr-2 opacity-50">&gt;</span>}
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start text-green-500 animate-pulse">
            <span className="mr-2">&gt;</span>
            <span className="text-sm">Processing neural request...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-green-800 bg-black">
        <div className="relative flex items-center">
          <span className="absolute left-3 text-green-600 animate-pulse">&gt;</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe behavior (e.g., 'Move right with D')"
            className="w-full bg-green-900/10 text-green-300 placeholder-green-800 border border-green-800 rounded-md py-3 pl-8 pr-12 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 font-mono"
            autoComplete="off"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="absolute right-2 text-green-600 hover:text-green-400 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default Terminal;
