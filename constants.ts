
import { Level, Quiz } from './types';

export const GAME_SIZE = 1024;
export const GRAVITY = 0.5;
export const FRICTION = 0.9; // Air resistance / ground friction
export const TERMINAL_VELOCITY = 20;

// Helper to create a quiz easily
const createQuiz = (id: string, x: number, y: number, question: string, options: string[], correct: number): Quiz => ({
  id,
  rect: { x, y, w: 40, h: 60 }, // Terminal size matches the visual in GameCanvas
  question,
  options,
  correctAnswer: correct
});

export const LEVELS: Level[] = [
  {
    id: 1,
    spawn: { x: 100, y: 900 },
    goal: { x: 900, y: 100, w: 64, h: 64 },
    platforms: [
      { x: 0, y: 1000, w: 1024, h: 24 }, // Floor
      { x: 0, y: 0, w: 24, h: 1024 },    // Left Wall
      { x: 1000, y: 0, w: 24, h: 1024 }, // Right Wall
      { x: 0, y: 0, w: 1024, h: 24 },    // Ceiling
      
      // Steps up
      { x: 200, y: 850, w: 200, h: 30 },
      { x: 600, y: 700, w: 200, h: 30 },
      { x: 200, y: 550, w: 200, h: 30 },
      { x: 600, y: 400, w: 200, h: 30 },
      { x: 300, y: 250, w: 300, h: 30 },
      { x: 750, y: 164, w: 100, h: 20 }, // Near goal
    ],
    hazards: [],
    quizzes: [
      // Floor Quiz
      createQuiz('q1-0', 500, 1000 - 60, "What does 'AI' stand for?", ["Automated Intel", "Artificial Intelligence", "Advanced Input", "Apple Inc"], 1),
      
      // Platform 1
      createQuiz('q1-1', 300, 850 - 60, "Which is a subset of AI?", ["Machine Learning", "Database", "Server", "Wifi"], 0),
      
      // Platform 2
      createQuiz('q1-2', 700, 700 - 60, "What is 'Training Data'?", ["The code", "Input used to teach the model", "The output result", "User Manual"], 1),
      
      // Platform 3
      createQuiz('q1-3', 300, 550 - 60, "What is a 'Neural Network' inspired by?", ["Tree roots", "The Human Brain", "River systems", "Solar system"], 1),
      
      // Platform 4
      createQuiz('q1-4', 700, 400 - 60, "What is 'Computer Vision'?", ["AI that sees/analyzes images", "A very sharp monitor", "VR Goggles", "Eye surgery robot"], 0),
      
      // Platform 5
      createQuiz('q1-5', 450, 250 - 60, "What is a 'Chatbot'?", ["A speaking robot", "Software that simulates conversation", "A messaging app", "A virus"], 1),

      // Goal Platform
      createQuiz('q1-6', 750, 164 - 60, "What is the 'Singularity'?", ["A black hole", "Hypothetical future AI superintelligence", "A math error", "Single player mode"], 1)
    ]
  },
  {
    id: 2,
    spawn: { x: 50, y: 900 },
    goal: { x: 512, y: 50, w: 60, h: 60 },
    platforms: [
        { x: 0, y: 1000, w: 200, h: 24 }, // Start Floor
        // Floating islands
        { x: 300, y: 850, w: 100, h: 20 },
        { x: 600, y: 750, w: 100, h: 20 },
        { x: 800, y: 600, w: 100, h: 20 },
        { x: 500, y: 450, w: 100, h: 20 },
        { x: 200, y: 300, w: 100, h: 20 },
        { x: 400, y: 150, w: 300, h: 20 }, // Goal platform
        { x: 0, y: 300, w: 20, h: 400 },
        { x: 1004, y: 300, w: 20, h: 400 },
    ],
    hazards: [
        { x: 0, y: 1010, w: 1024, h: 14 }
    ],
    quizzes: [
      createQuiz('q2-1', 330, 850 - 60, "What is an 'Algorithm'?", ["A dance move", "Set of rules to solve a problem", "Al Gore's rhythm", "A random number"], 1),
      createQuiz('q2-2', 630, 750 - 60, "What is 'Deep Learning'?", ["Learning while sleeping", "Multi-layered neural networks", "Scuba diving study", "Reading thick books"], 1),
      createQuiz('q2-3', 830, 600 - 60, "Which is a famous AI playing Chess?", ["Deep Blue", "Big Red", "Green Giant", "Yellow Submarine"], 0),
      createQuiz('q2-4', 530, 450 - 60, "What does GPU stand for?", ["General Processing Unit", "Graphics Processing Unit", "Game Playing Unit", "Global Power Usage"], 1),
      createQuiz('q2-5', 230, 300 - 60, "What is 'Bias' in AI?", ["A slanted line", "Prejudice in data/output", "Electric current", "Diagonal movement"], 1),
      createQuiz('q2-6', 450, 150 - 60, "Who wrote the 'Three Laws of Robotics'?", ["Isaac Asimov", "Elon Musk", "Alan Turing", "George Lucas"], 0)
    ]
  },
  {
      id: 3,
      spawn: { x: 512, y: 950 },
      goal: { x: 512, y: 80, w: 50, h: 50 },
      platforms: [
          { x: 412, y: 1000, w: 200, h: 24 }, // Start
          // Narrow tower climb
          { x: 250, y: 850, w: 80, h: 20 },
          { x: 694, y: 750, w: 80, h: 20 },
          { x: 250, y: 650, w: 80, h: 20 },
          { x: 694, y: 550, w: 80, h: 20 },
          { x: 462, y: 450, w: 100, h: 20 }, // Middle rest
          { x: 200, y: 350, w: 50, h: 20 },
          { x: 774, y: 350, w: 50, h: 20 },
          { x: 462, y: 200, w: 100, h: 20 }, // Goal platform
      ],
      hazards: [
          { x: 480, y: 440, w: 64, h: 10 },
          { x: 0, y: 1010, w: 1024, h: 14 }
      ],
      quizzes: [
        createQuiz('q3-1', 270, 850 - 60, "What is 'Generative AI'?", ["AI that creates new content", "AI that runs generators", "Old AI", "Generic AI"], 0),
        createQuiz('q3-2', 714, 750 - 60, "What is a 'Prompt'?", ["Being on time", "Input given to an LLM", "A command line", "A quick response"], 1),
        createQuiz('q3-3', 270, 650 - 60, "What is 'Hallucination'?", ["Confident but wrong answer", "Visual glitch", "System crash", "Virus"], 0),
        createQuiz('q3-4', 714, 550 - 60, "What is a 'Token'?", ["A coin", "Unit of text for LLMs", "A password", "A pixel"], 1),
        createQuiz('q3-5', 490, 450 - 60, "What is 'Temperature'?", ["Heat level", "Randomness parameter", "CPU Speed", "Fan speed"], 1),
        createQuiz('q3-6', 210, 350 - 60, "What is 'Multimodal'?", ["Many modes of transport", "Processing text, images, audio", "Multiple monitors", "Multiplayer"], 1),
        createQuiz('q3-7', 785, 350 - 60, "What is 'Fine-tuning'?", ["Adjusting radio", "Training on specific data", "Cleaning dust", "Fixing bugs"], 1),
        createQuiz('q3-8', 490, 200 - 60, "What is 'AGI'?", ["Artificial General Intelligence", "Advanced Graphic Interface", "Anti-Gravity Item", "Automated Game Intel"], 0)
      ]
  }
];
