import React, { useRef, useEffect } from 'react';
import { GameState, InputState, AIMod, Vector2, Rect, Level, Quiz } from '../types';
import { GRAVITY, FRICTION, TERMINAL_VELOCITY, GAME_SIZE } from '../constants';

interface GameCanvasProps {
  mods: AIMod[];
  level: Level;
  solvedQuizIds: string[];
  isPaused: boolean;
  onGameStateChange: (state: GameState) => void;
  onLog: (text: string) => void;
  onQuizTrigger: (quiz: Quiz) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  mods, 
  level, 
  solvedQuizIds,
  isPaused,
  onGameStateChange, 
  onLog, 
  onQuizTrigger 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Initialized useRef with 0 to fix "Expected 1 arguments, but got 0" error
  const requestRef = useRef<number>(0);
  
  // Ref to hold props that change so the loop can access them without re-binding
  const propsRef = useRef({ solvedQuizIds, isPaused, level });
  useEffect(() => {
    propsRef.current = { solvedQuizIds, isPaused, level };
  }, [solvedQuizIds, isPaused, level]);

  const stateRef = useRef<GameState>({
    player: {
      x: level.spawn.x,
      y: level.spawn.y,
      vx: 0,
      vy: 0,
      width: 40,
      height: 40,
      color: '#00ff00',
      isGrounded: false
    },
    level: level,
    status: 'playing',
    time: 0
  });

  const inputRef = useRef<InputState>({ keys: {} });

  // Update internal state when level prop changes
  useEffect(() => {
    const s = stateRef.current;
    s.level = level;
    s.player.x = level.spawn.x;
    s.player.y = level.spawn.y;
    s.player.vx = 0;
    s.player.vy = 0;
    s.status = 'playing';
    s.time = 0;
    onLog(`Loaded Level ${level.id}`);
  }, [level, onLog]);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      inputRef.current.keys[e.key] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      inputRef.current.keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const checkCollision = (rect1: Rect, rect2: Rect): boolean => {
    return (
      rect1.x < rect2.x + rect2.w &&
      rect1.x + rect1.w > rect2.x &&
      rect1.y < rect2.y + rect2.h &&
      rect1.y + rect1.h > rect2.y
    );
  };

  const resolveCollisions = (player: any, level: any) => {
    player.isGrounded = false;
    
    // Check platforms
    for (const platform of level.platforms) {
      const pRect = { x: player.x, y: player.y, w: player.width, h: player.height };
      
      if (checkCollision(pRect, platform)) {
        const prevY = player.y - player.vy;
        
        // Landed on top
        if (prevY + player.height <= platform.y) {
           player.y = platform.y - player.height;
           player.vy = 0;
           player.isGrounded = true;
        }
        // Hit bottom of platform
        else if (prevY >= platform.y + platform.h) {
           player.y = platform.y + platform.h;
           player.vy = 0;
        }
        // Hit left/right
        else {
           const prevX = player.x - player.vx;
           if (prevX + player.width <= platform.x) {
             player.x = platform.x - player.width;
             player.vx = 0;
           } else if (prevX >= platform.x + platform.w) {
             player.x = platform.x + platform.w;
             player.vx = 0;
           }
        }
      }
    }
  };

  const update = () => {
    const { isPaused, solvedQuizIds } = propsRef.current;
    
    // Always render, even if paused
    draw();

    // If paused (e.g., Quiz is open), skip physics updates
    if (isPaused) {
      requestRef.current = requestAnimationFrame(update);
      return;
    }

    const state = stateRef.current;
    if (state.status !== 'playing') {
       requestRef.current = requestAnimationFrame(update);
       return;
    }

    const { player, level } = state;
    const input = inputRef.current;

    // 1. Friction
    player.vx *= FRICTION;

    // 2. AI Logic
    mods.forEach(mod => {
      if (!mod.active) return;
      try {
        const runMod = new Function('player', 'input', mod.code);
        runMod(player, input);
      } catch (err: any) {
        if (!mod.error) {
           mod.error = err.message;
           onLog(`Runtime Error in '${mod.name}': ${err.message}`);
        }
      }
    });

    // 3. Gravity
    player.vy += GRAVITY;

    // 4. Terminal Velocity
    player.vy = Math.min(Math.max(player.vy, -TERMINAL_VELOCITY), TERMINAL_VELOCITY);
    player.vx = Math.min(Math.max(player.vx, -TERMINAL_VELOCITY), TERMINAL_VELOCITY);

    // 5. Apply Position
    player.x += player.vx;
    player.y += player.vy;

    // 6. Collisions
    resolveCollisions(player, level);

    // 7. Bounds
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > GAME_SIZE) player.x = GAME_SIZE - player.width;
    if (player.y > GAME_SIZE) respawn();

    // 8. Goal
    if (state.status === 'playing' && checkCollision({x: player.x, y: player.y, w: player.width, h: player.height}, level.goal)) {
      state.status = 'won';
      onGameStateChange({...state});
    }

    // 9. Hazards
    for (const hazard of level.hazards) {
      if (checkCollision({x: player.x, y: player.y, w: player.width, h: player.height}, hazard)) {
        respawn();
        onLog("Game Over: You hit a hazard!");
      }
    }

    // 10. Quizzes
    if (level.quizzes) {
      for (const quiz of level.quizzes) {
        // If colliding and not solved
        if (!solvedQuizIds.includes(quiz.id)) {
           if (checkCollision({x: player.x, y: player.y, w: player.width, h: player.height}, quiz.rect)) {
             // Stop player
             player.vx = 0;
             player.vy = 0;
             // Slight push back to prevent immediate re-trigger on close if they don't move
             if (player.x < quiz.rect.x) player.x -= 2;
             else player.x += 2;
             
             onQuizTrigger(quiz);
           }
        }
      }
    }

    state.time += 1;
    requestRef.current = requestAnimationFrame(update);
  };

  const respawn = () => {
    const state = stateRef.current;
    state.player.x = state.level.spawn.x;
    state.player.y = state.level.spawn.y;
    state.player.vx = 0;
    state.player.vy = 0;
    onLog("Respawning...");
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const state = stateRef.current;
    const { solvedQuizIds } = propsRef.current;

    // Clear
    ctx.fillStyle = '#0f172a'; 
    ctx.fillRect(0, 0, GAME_SIZE, GAME_SIZE);

    // Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    const gridSize = 64;
    for(let x=0; x<=GAME_SIZE; x+=gridSize) {
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,GAME_SIZE); ctx.stroke();
    }
    for(let y=0; y<=GAME_SIZE; y+=gridSize) {
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(GAME_SIZE,y); ctx.stroke();
    }

    // Platforms
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#64748b';
    state.level.platforms.forEach(p => {
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    });

    // Hazards
    ctx.fillStyle = '#ef4444';
    state.level.hazards.forEach(h => {
       ctx.fillRect(h.x, h.y, h.w, h.h);
       ctx.shadowColor = '#ef4444';
       ctx.shadowBlur = 10;
       ctx.fillRect(h.x, h.y, h.w, h.h);
       ctx.shadowBlur = 0;
    });

    // Quizzes (Computer Terminals)
    if (state.level.quizzes) {
      state.level.quizzes.forEach(q => {
        const isSolved = solvedQuizIds.includes(q.id);
        ctx.fillStyle = isSolved ? '#22c55e' : '#eab308'; // Green if solved, Yellow if not
        
        // Terminal monitor stand
        ctx.fillRect(q.rect.x + 10, q.rect.y + 40, 20, 20);
        // Monitor
        ctx.fillRect(q.rect.x, q.rect.y, q.rect.w, 40);
        
        // Screen glow
        ctx.fillStyle = isSolved ? '#86efac' : '#fef08a';
        ctx.fillRect(q.rect.x + 4, q.rect.y + 4, q.rect.w - 8, 32);

        if (!isSolved) {
           // "?" on screen
           ctx.fillStyle = '#000';
           ctx.font = 'bold 20px monospace';
           ctx.textAlign = 'center';
           ctx.fillText("?", q.rect.x + q.rect.w/2, q.rect.y + 25);
        } else {
           // Checkmark
           ctx.fillStyle = '#000';
           ctx.font = 'bold 20px monospace';
           ctx.textAlign = 'center';
           ctx.fillText("✓", q.rect.x + q.rect.w/2, q.rect.y + 25);
        }
      });
    }

    // Goal
    const goal = state.level.goal;
    ctx.fillStyle = '#10b981'; 
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 20;
    ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
    ctx.shadowBlur = 0;

    // Player
    const p = state.player;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 15;
    ctx.fillRect(p.x, p.y, p.width, p.height);
    ctx.fillStyle = 'white';
    const lookOffset = p.vx > 0 ? 5 : p.vx < 0 ? -5 : 0;
    ctx.fillRect(p.x + 10 + lookOffset, p.y + 10, 8, 8);
    ctx.fillRect(p.x + 22 + lookOffset, p.y + 10, 8, 8);
    ctx.shadowBlur = 0;

    // Victory Text
    if (state.status === 'won') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, GAME_SIZE, GAME_SIZE);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 80px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SYSTEM HACKED', GAME_SIZE/2, GAME_SIZE/2);
      ctx.font = '30px monospace';
      ctx.fillStyle = '#fff';
      ctx.fillText('Level Complete', GAME_SIZE/2, GAME_SIZE/2 + 50);
    }
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [mods]); 

  useEffect(() => {
    if (mods.length === 0) {
      stateRef.current.status = 'playing';
      stateRef.current.player.x = level.spawn.x;
      stateRef.current.player.y = level.spawn.y;
    }
  }, [mods, level]);

  return (
    <div className="relative w-full h-full flex justify-center items-center bg-zinc-900 overflow-hidden">
      <div className="relative" style={{ width: '100%', height: '100%', maxHeight: '100vw', maxWidth: '100vh', aspectRatio: '1/1' }}>
        <canvas
          ref={canvasRef}
          width={GAME_SIZE}
          height={GAME_SIZE}
          className="w-full h-full object-contain bg-black shadow-2xl"
          style={{ imageRendering: 'pixelated' }}
        />
        <div className="absolute top-4 left-4 text-xs text-white/50 font-mono pointer-events-none">
          RES: {GAME_SIZE}x{GAME_SIZE}px <br/>
          LEVEL: {level.id} <br/>
          RENDER: ACTIVE
        </div>
      </div>
    </div>
  );
};

export default GameCanvas;