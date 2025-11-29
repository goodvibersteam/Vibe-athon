
export interface Vector2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Quiz {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index
  rect: Rect; // Trigger zone
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  isGrounded: boolean;
  // Dynamic properties that AI might want to add/use
  [key: string]: any;
}

export interface Level {
  id: number;
  platforms: Rect[];
  goal: Rect;
  spawn: Vector2;
  hazards: Rect[];
  quizzes: Quiz[];
}

export interface GameState {
  player: PlayerState;
  level: Level;
  status: 'playing' | 'won' | 'lost';
  time: number;
}

export interface InputState {
  keys: Record<string, boolean>;
}

export interface AIMod {
  id: string;
  name: string;
  code: string; // The function body
  active: boolean;
  error?: string;
}

export enum MessageType {
  USER = 'user',
  AI = 'ai',
  SYSTEM = 'system'
}

export interface ChatMessage {
  id: string;
  type: MessageType;
  text: string;
}
