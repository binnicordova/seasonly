/**
 * Quiz definition. Every answer nudges three axes:
 *   temp    (+ warm  / - cool)
 *   value   (+ light / - deep)
 *   chroma  (+ bright/ - soft)
 * Pure data, no imports, so `scripts/scoring-check.ts` can run it directly in Node.
 */

export interface Weights {
  temp?: number;
  value?: number;
  chroma?: number;
}

export interface QuizOption {
  id: string;
  label: string;
  weights: Weights;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  hint?: string;
  options: QuizOption[];
}

export const QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'veins',
    prompt: 'Look at the veins on your inner wrist. What colour are they?',
    hint: 'Check in natural daylight.',
    options: [
      { id: 'green', label: 'Mostly green or olive', weights: { temp: 2 } },
      { id: 'blue', label: 'Mostly blue or purple', weights: { temp: -2 } },
      { id: 'mix', label: 'A mix / hard to tell', weights: {} },
    ],
  },
  {
    id: 'metal',
    prompt: 'Which jewellery flatters you more?',
    options: [
      { id: 'gold', label: 'Gold', weights: { temp: 2 } },
      { id: 'silver', label: 'Silver', weights: { temp: -2 } },
      { id: 'both', label: 'Both look good', weights: {} },
    ],
  },
  {
    id: 'sun',
    prompt: 'How does your skin react to the sun?',
    options: [
      { id: 'burn', label: 'Burns easily, rarely tans', weights: { temp: -1, value: 1 } },
      { id: 'burn-tan', label: 'Burns first, then tans', weights: {} },
      { id: 'tan', label: 'Tans easily to golden', weights: { temp: 1, value: -1 } },
      { id: 'deep', label: 'Rarely burns, my skin is deep', weights: { value: -2 } },
    ],
  },
  {
    id: 'hair',
    prompt: 'What is your natural hair colour?',
    options: [
      { id: 'light', label: 'Light blonde or light ash', weights: { value: 2 } },
      { id: 'medium', label: 'Medium / dark blonde or light brown', weights: { chroma: -1 } },
      { id: 'dark', label: 'Dark brown or black', weights: { value: -2, chroma: 1 } },
      { id: 'red', label: 'Red, copper or auburn', weights: { temp: 2 } },
    ],
  },
  {
    id: 'eyes',
    prompt: 'Which best describes your eyes?',
    options: [
      { id: 'light', label: 'Light blue or grey', weights: { value: 1, temp: -1 } },
      { id: 'clear', label: 'Clear, sparkling blue / green / turquoise', weights: { chroma: 2 } },
      { id: 'soft', label: 'Soft hazel or muted green-brown', weights: { chroma: -2, temp: 1 } },
      { id: 'dark', label: 'Dark brown or near-black', weights: { value: -2, chroma: 1 } },
    ],
  },
  {
    id: 'contrast',
    prompt: 'How much contrast is there between your hair, skin and eyes?',
    options: [
      { id: 'high', label: 'High: they stand apart', weights: { chroma: 2, value: -1 } },
      { id: 'medium', label: 'Medium', weights: {} },
      { id: 'low', label: 'Low: everything blends softly', weights: { chroma: -2, value: 1 } },
    ],
  },
  {
    id: 'white',
    prompt: 'Next to your face, which white looks better?',
    options: [
      { id: 'pure', label: 'Crisp, pure white', weights: { temp: -1, chroma: 1 } },
      { id: 'cream', label: 'Cream or ivory', weights: { temp: 1, chroma: -1 } },
      { id: 'either', label: 'No real difference', weights: {} },
    ],
  },
  {
    id: 'brights',
    prompt: 'Bold, saturated colours (cobalt, hot pink, emerald) on you…',
    options: [
      { id: 'glow', label: 'Make me glow', weights: { chroma: 2 } },
      { id: 'overpower', label: 'Overpower me: muted, dusty shades suit me better', weights: { chroma: -2 } },
      { id: 'some', label: 'Some work, some don’t', weights: {} },
    ],
  },
  {
    id: 'black',
    prompt: 'How do you look in black near your face?',
    options: [
      { id: 'striking', label: 'Striking and sharp', weights: { value: -2, chroma: 1 } },
      { id: 'harsh', label: 'Too harsh, it drains me', weights: { value: 2 } },
      { id: 'okay', label: 'It’s okay', weights: {} },
    ],
  },
  {
    id: 'vibe',
    prompt: 'Friends would describe your natural colouring as…',
    options: [
      { id: 'delicate', label: 'Light and delicate', weights: { value: 2 } },
      { id: 'earthy', label: 'Warm and earthy', weights: { temp: 1, chroma: -1 } },
      { id: 'dramatic', label: 'Dramatic and vivid', weights: { chroma: 1, value: -1 } },
      { id: 'soft', label: 'Soft and gentle', weights: { chroma: -2 } },
    ],
  },
];

/** answers[questionId] = optionId */
export type Answers = Record<string, string>;
