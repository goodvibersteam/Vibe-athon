import React, { useState, useCallback, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import Terminal from './components/Terminal';
import QuizModal from './components/QuizModal';
import { generateGameCode } from './services/geminiService';
import { GameState, ChatMessage, MessageType, AIMod, Quiz } from './types';
import { RotateCcw, Monitor } from 'lucide-react';
import { LEVELS } from './constants';

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', type: MessageType.SYSTEM, text: 'System initialized. Neural interface active.' },
    { id: '2', type: MessageType.AI, text: 'Greetings. I am the Game Genie. The physics engine is running, but the player has no movement logic. Tell me how you want to move.' }
  ]);
  const [mods, setMods] = useState<AIMod[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [levelIndex, setLevelIndex] = useState(0);
  const [resetCount, setResetCount] = useState(0);
  
  // Quiz State
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [solvedQuizIds, setSolvedQuizIds] = useState<string[]>([]);

  const currentLevel = LEVELS[levelIndex];

  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      type: MessageType.USER,
      text
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const result = await generateGameCode(text);
      
      const newMod: AIMod = {
        id: Date.now().toString(),
        name: result.explanation || 'Custom Logic',
        code: result.code,
        active: true
      };

      setMods(prev => [...prev, newMod]);

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: MessageType.AI,
        text: `Code generated: ${result.explanation}`
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: MessageType.SYSTEM,
        text: 'Error generating code logic.'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMod = (id: string) => {
    setMods(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
  };

  const handleDeleteMod = (id: string) => {
    setMods(prev => prev.filter(m => m.id !== id));
  };

  const handleLog = useCallback((text: string) => {
    setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last && last.type === MessageType.SYSTEM && last.text === text) return prev;
        return [...prev, { id: Date.now().toString(), type: MessageType.SYSTEM, text }];
    });
  }, []);

  const resetGame = () => {
    setMods([]);
    setLevelIndex(0);
    setSolvedQuizIds([]);
    setActiveQuiz(null);
    setResetCount(0);
    setMessages([
        { id: Date.now().toString(), type: MessageType.SYSTEM, text: 'System Reset. All modules purged.' },
        { id: (Date.now()+1).toString(), type: MessageType.AI, text: 'Memory cleared. Ready for new instructions.' }
    ]);
  };

  // Quiz Handlers
  const handleQuizTrigger = useCallback((quiz: Quiz) => {
    setActiveQuiz(quiz);
  }, []);

  const handleQuizAnswer = (index: number) => {
    if (!activeQuiz) return;
    
    if (index === activeQuiz.correctAnswer) {
       // Correct
       setSolvedQuizIds(prev => [...prev, activeQuiz.id]);
       handleLog(`Security Protocol Bypassed: Quiz ${activeQuiz.id} Solved.`);
       setActiveQuiz(null);
    } else {
       // Incorrect
       handleLog(`Access Denied: Incorrect Answer. SYSTEM RESET INITIATED.`);
       setActiveQuiz(null); 
       
       // Reset Level Logic: Clear progress and force respawn
       setSolvedQuizIds([]);
       setResetCount(prev => prev + 1);
    }
  };

  // Handle Level Progression
  useEffect(() => {
    if (gameState?.status === 'won') {
      const timer = setTimeout(() => {
        if (levelIndex < LEVELS.length - 1) {
          setLevelIndex(prev => prev + 1);
          setSolvedQuizIds([]); // Reset quizzes for new level
          handleLog(`Level ${levelIndex + 1} Complete. Advancing to Sector ${levelIndex + 2}...`);
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [gameState?.status, levelIndex, handleLog]);

  return (
    <div className="flex h-screen w-screen bg-zinc-950 text-white overflow-hidden font-sans">
      {/* Left: Game View */}
      <div className="flex-1 relative flex flex-col min-w-0">
        <header className="h-12 bg-zinc-900 border-b border-zinc-800 flex items-center px-4 justify-between">
            <div className="flex items-center gap-2 text-green-500">
                <Monitor className="w-5 h-5" />
                <h1 className="font-bold tracking-widest text-sm md:text-base">NEURO_PLATFORMER // 1024px</h1>
            </div>
            <div className="flex items-center gap-4">
               <div className="text-xs font-mono text-zinc-400">
                  SECTOR: <span className="text-green-400 font-bold">{levelIndex + 1}/{LEVELS.length}</span>
               </div>
               {gameState?.status === 'won' && <span className="text-green-400 font-bold animate-pulse text-xs">LEVEL COMPLETE</span>}
               
               <button 
                onClick={resetGame}
                className="flex items-center gap-2 px-3 py-1 bg-zinc-800 hover:bg-red-900/50 hover:text-red-400 rounded text-xs transition-colors border border-zinc-700"
               >
                 <RotateCcw className="w-3 h-3" /> RESET SYSTEM
               </button>
            </div>
        </header>

        <div className="flex-1 bg-black flex items-center justify-center p-4 relative">
             <GameCanvas 
                key={`${levelIndex}-${resetCount}`}
                mods={mods} 
                level={currentLevel}
                solvedQuizIds={solvedQuizIds}
                isPaused={!!activeQuiz}
                onGameStateChange={setGameState}
                onLog={handleLog}
                onQuizTrigger={handleQuizTrigger}
             />

             {/* Quiz Overlay */}
             {activeQuiz && (
               <QuizModal quiz={activeQuiz} onAnswer={handleQuizAnswer} />
             )}
        </div>
      </div>

      {/* Right: Terminal Interface */}
      <div className="w-96 border-l border-green-900 shadow-2xl z-10 flex-shrink-0">
        <Terminal 
          messages={messages}
          mods={mods}
          onSendMessage={handleSendMessage}
          onToggleMod={handleToggleMod}
          onDeleteMod={handleDeleteMod}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}