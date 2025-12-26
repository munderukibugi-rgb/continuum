
import { Phase } from './types';

export const PHASE_ORIENTATION: Record<Phase, string> = {
  [Phase.Phase1]: "Deep rest. Silence. No interpretation.",
  [Phase.Phase2]: "Fragments are enough. Stay with the pieces.",
  [Phase.Phase3]: "Observation is movement. Notice the pattern.",
  [Phase.Phase4]: "Reorganization. The new eyes emerge.",
  [Phase.Phase5]: "Living the conversation. Integration is life."
};

export const PHASE_QUOTES: Record<Phase, string[]> = {
  [Phase.Phase1]: [
    "Be patient toward all that is unresolved. — Rilke",
    "Silence is the language of God. — Rumi",
    "Stay in the body. The mind is a liar right now."
  ],
  [Phase.Phase2]: [
    "The wound is where the light enters. — Rumi",
    "Make the darkness conscious. — Jung",
    "Fragments contain the whole."
  ],
  [Phase.Phase3]: [
    "The soil for the future is the heart. — Jung",
    "Patterns are just energy seeking home.",
    "Look into your own heart."
  ],
  [Phase.Phase4]: [
    "I am what I choose to become. — Jung",
    "New eyes see old things differently.",
    "The clarity of the stillness is the work."
  ],
  [Phase.Phase5]: [
    "Become who you truly are. — Jung",
    "Where your fear is, there is your task.",
    "Integrity needs no explanation."
  ]
};

export const SOUL_SIT_PROTOCOL = [
  { id: 'setup', label: 'Posture', duration: 90, template: "Ground your feet. Straighten the spine. Soften the jaw. Arrive in the somatic weight of this body." },
  { id: 'box', label: 'Box Breath', duration: 120, template: "Inhale 4. Hold 4. Exhale 4. Hold 4. Find the rhythm of the square." },
  { id: 'soul_questions', label: 'Inquiry', duration: 180, template: "Ask the heart: Who am I? What do I want? What is my purpose? What am I grateful for? Let the vibration land." },
  { id: 'mantra', label: 'Aham', duration: 120, template: "Vibrate the sound: Aham. I am. Let the 'M' hum in the chest. Aham." },
  { id: 'intentions_close', label: 'Intentions', duration: 90, template: "Plant the seeds: Joyful body. Compassionate heart. Alert mind. Lightness of being." }
];

export const PROMPTS: Record<Phase, string[]> = {
  [Phase.Phase1]: ["Where is the weight?", "What is the texture of now?", "Describe the raw silence.", "The breath: shallow or deep?"],
  [Phase.Phase2]: ["What felt 'other' today?", "Describe a sound that lingered.", "What is beneath the static?", "A moment of in-betweenness."],
  [Phase.Phase3]: ["Where is the tension moving?", "What are you no longer fixing?", "A dream fragment.", "The earth beneath: note its strength."],
  [Phase.Phase4]: ["What is seen with new eyes?", "A boundary you held today.", "What part of the old story is gone?", "The stillness: how does it feel?"],
  [Phase.Phase5]: ["The simplest truth right now.", "A moment of total alignment.", "What has shifted at the root?", "The next quiet step."]
};

export const SHADOW_QUESTIONS = [
  "What are you avoiding?",
  "What is the unlit corner saying?",
  "Where did you hide today?",
  "What is hard to admit?",
  "The judgment you felt: look at it.",
  "What is the body protecting with this tension?",
  "What would happen if you stopped performing?"
];

export const HYGIENE_CUES = [
  "Ground with water before opening your device.",
  "Limit social noise for one hour after this reflection.",
  "Notice one boundary that needs gentle firming.",
  "Wash your hands with the intention of releasing the day's static.",
  "Spend five minutes in literal silence before sleep.",
  "Acknowledge one piece of beauty that was not made by humans.",
  "Keep your reflections private for the next 24 hours.",
  "Walk barefoot on the earth for five minutes if possible.",
  "Scent your space with something grounding (cedar, sandalwood, sage)."
];

export const BODY_SCAN_PROMPT = "Scanning: Note static, heat, or numbness.";
export const GLIMMER_PROMPT = "A moment of ease or safety?";
export const SYMBOL_PROMPT = "One archetypal image (e.g., a silver key).";

export const getPhaseFromDays = (days: number): Phase => {
  if (days <= 7) return Phase.Phase1;
  if (days <= 14) return Phase.Phase2;
  if (days <= 21) return Phase.Phase3;
  if (days <= 28) return Phase.Phase4;
  return Phase.Phase5;
};

export const ETHOS_POINTERS = [
  { title: "Containment", text: "Safety over stimulation." },
  { title: "Shadow", text: "Acknowledge the hidden." },
  { title: "Glimmers", text: "Small moments are the work." }
];
