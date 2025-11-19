import { Type } from "@google/genai";

export interface PhonicsPart {
  grapheme: string;
  phoneme: string;
  type: 'vowel' | 'consonant' | 'silent' | 'combo';
  reading: string; // Pronunciation guide for TTS
}

export interface WordData {
  word: string;
  ipa: string;
  definition: string; // Chinese definition
  phonics: PhonicsPart[];
  exampleSentence: string;
  partOfSpeech: string;
}

export enum DifficultyLevel {
  Level1 = "Level 1",
  Level2 = "Level 2",
  Level3 = "Level 3",
  Level4 = "Level 4",
  Level5 = "Level 5"
}

// API Response Type for GenAI Schema
export const WordResponseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      word: { type: Type.STRING },
      ipa: { type: Type.STRING, description: "The International Phonetic Alphabet representation" },
      definition: { type: Type.STRING, description: "Meaning in Chinese (Simplified)" },
      partOfSpeech: { type: Type.STRING, description: "e.g., noun, verb, adj" },
      exampleSentence: { type: Type.STRING },
      phonics: {
        type: Type.ARRAY,
        description: "Breakdown of the word into grapheme-phoneme pairs. CRITICAL: Every letter in the word must be accounted for.",
        items: {
          type: Type.OBJECT,
          properties: {
            grapheme: { type: Type.STRING, description: "The specific letter(s)" },
            phoneme: { type: Type.STRING, description: "The specific sound (IPA)" },
            type: { type: Type.STRING, enum: ["vowel", "consonant", "silent", "combo"], description: "Type of sound/letter" },
            reading: { 
              type: Type.STRING, 
              description: "A phonetic approximation string for Text-To-Speech engines to pronounce the ISOLATED sound correctly. E.g., for 'b'->'buh', 'ph'->'ff', 'nk'->'ngk', 'tion'->'shun', short 'a'->'ah'." 
            }
          },
          required: ["grapheme", "phoneme", "type", "reading"]
        }
      }
    },
    required: ["word", "ipa", "definition", "phonics", "exampleSentence", "partOfSpeech"]
  }
};