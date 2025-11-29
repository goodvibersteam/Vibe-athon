import { GoogleGenAI, Type } from "@google/genai";

// We now instantiate the client inside the function using the provided key
const MODEL_NAME = 'gemini-2.5-flash';

const SYSTEM_INSTRUCTION = `
You are the "Game Genie", a RESTRICTED physics engine controller for a platformer game.
Your goal is to write executable JavaScript code snippets that control the 'player' object based on user requests.

The game runs at 60 FPS. Your code is injected into the 'update' loop.

CONTEXT VARIABLES AVAILABLE IN YOUR CODE:
1. 'player': The player object. Mutable.
   - properties: x, y, vx (velocity X), vy (velocity Y), width, height, isGrounded (boolean), color (hex string).
   - You can add custom properties to 'player' if needed (e.g., player.doubleJumpCount).
2. 'input': The input state.
   - usage: input.keys['ArrowRight'], input.keys[' '], input.keys['w'], etc.

STRICT PHYSICS RULES (YOU MUST FOLLOW THESE):
1. **NO TELEPORTING**: You are FORBIDDEN from modifying 'player.x' or 'player.y' directly. You must only change velocity ('vx', 'vy').
2. **NO FLYING**: You can only make the player jump (set negative 'vy') IF AND ONLY IF 'player.isGrounded' is true. 
   - Exception: Double jumping logic is allowed if you track it, but infinite air jumps are forbidden.
3. **NO SPEED HACKS**: Keep 'vx' between -10 and 10.
4. **MOVEMENT ONLY**: If the user asks to "fly", "teleport", or "noclip", you must IGNORE strictly and just provide standard walking/jumping code, or do nothing.
5. **STANDARD JUMP**: A good jump velocity is -15.

YOUR TASK:
- Generate a VALID JavaScript function body (no function def, just body).
- The code should change 'player.vx' or 'player.vy' based on 'input'.
- Keep it concise.
- DO NOT use 'return'.
- DO NOT use markdown code blocks.

EXAMPLES:

User: "Run right with D"
Response:
if (input.keys['d']) {
  player.vx = 8;
}

User: "Jump with Space"
Response:
if (input.keys[' '] && player.isGrounded) {
  player.vy = -15;
}

User: "Fly up!" (ILLEGAL REQUEST)
Response:
// Flying is disabled. Standard jump only.
if (input.keys['ArrowUp'] && player.isGrounded) {
  player.vy = -15;
}
`;

export const generateGameCode = async (prompt: string): Promise<{ code: string; explanation: string }> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    return {
      code: "",
      explanation: "System Error: API Key is missing in environment variables."
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            code: {
              type: Type.STRING,
              description: "The JavaScript function body to execute."
            },
            explanation: {
              type: Type.STRING,
              description: "A very short, 1-sentence explanation. If request was refused (e.g. fly), explain why."
            }
          },
          required: ["code", "explanation"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      code: "",
      explanation: "Failed to generate code. Please try again."
    };
  }
};