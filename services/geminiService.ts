
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";
import { DailyEntry, User } from "../types";
import { SOUL_SIT_PROTOCOL, SHADOW_QUESTIONS } from "../constants";

let sharedAudioContext: AudioContext | null = null;

export const getAudioContext = () => {
  if (!sharedAudioContext) {
    sharedAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  }
  return sharedAudioContext;
};

const handleApiError = (error: any) => {
  console.error("Gemini API Error:", error);
  if (error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED")) {
    throw new Error("QUOTA_EXHAUSTED");
  }
  throw error;
};

export const generateWeeklySummary = async (entries: DailyEntry[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const text = entries.map(e => e.journal_text).join('\n');
  const prompt = `Mirror back themes from these fragments. Poetic, minimalist.\n${text}`;
  try {
    const response = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: prompt });
    return response.text || "Silence.";
  } catch (error) { return handleApiError(error); }
};

export const generateGroundingImage = async (promptText: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: `Minimalist photo: ${promptText}. Muted tones, stone, light. No text.` }] },
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
    const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    return part ? `data:image/png;base64,${part.inlineData.data}` : "";
  } catch (error) { return handleApiError(error); }
};

export const generateSegmentAudio = async (text: string, voice: 'Puck' | 'Kore' = 'Puck'): Promise<Uint8Array> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const res = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read groundingly, very slowly with deep pauses: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
      },
    });
    const data = res.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!data) throw new Error("Audio failed");
    return decode(data);
  } catch (error) { return handleApiError(error); }
};

export const generateShadowInquiry = async (user: User): Promise<string> => {
  // Use book prompts mixed with occasional AI generation for speed and relevance
  const useBook = Math.random() > 0.3;
  if (useBook) {
    return SHADOW_QUESTIONS[Math.floor(Math.random() * SHADOW_QUESTIONS.length)];
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const res = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate one piercing shadow inquiry for someone integrating ${user.experience_type}. One sentence. Archetypal.`,
    });
    return res.text?.replace(/"/g, '') || SHADOW_QUESTIONS[0];
  } catch (error) { 
    return SHADOW_QUESTIONS[Math.floor(Math.random() * SHADOW_QUESTIONS.length)];
  }
};

export const generateTTS = async (text: string): Promise<Uint8Array> => {
  return generateSegmentAudio(text, 'Kore');
};

export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) { bytes[i] = binaryString.charCodeAt(i); }
  return bytes;
}

export async function playAudio(data: Uint8Array): Promise<void> {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') await ctx.resume();
  
  // Decoding raw PCM if that's what's returned, but generateContent TTS returns PCM
  // Our decode function returns Uint8Array, we need to convert to Float32 for buffer
  const numChannels = 1;
  const sampleRate = 24000;
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
  
  return new Promise((resolve) => {
    source.onended = () => resolve();
  });
}

export function createAudioBlob(data: Float32Array) {
  const int16 = new Int16Array(data.length);
  for (let i = 0; i < data.length; i++) { int16[i] = data[i] * 32768; }
  let binary = '';
  const bytes = new Uint8Array(int16.buffer);
  for (let i = 0; i < bytes.byteLength; i++) { binary += String.fromCharCode(bytes[i]); }
  return { data: btoa(binary), mimeType: 'audio/pcm;rate=16000' };
}

export const connectTranscriber = (callbacks: {
  onTranscription: (text: string) => void;
  onClose: () => void;
  onError: (e: any) => void;
}) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onmessage: async (message: LiveServerMessage) => {
        const text = message.serverContent?.inputAudioTranscription?.text || message.serverContent?.outputTranscription?.text;
        if (text) callbacks.onTranscription(text);
      },
      onerror: (e) => callbacks.onError(e),
      onclose: () => callbacks.onClose(),
    },
    config: {
      responseModalities: [Modality.AUDIO],
      inputAudioTranscription: {},
      systemInstruction: 'Transcribe only.',
    },
  });
};
