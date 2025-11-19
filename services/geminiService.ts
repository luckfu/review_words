import { GoogleGenAI } from "@google/genai";
import { DifficultyLevel, WordData, WordResponseSchema } from "../types";

const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "dummy-key-for-build" });

const getLevelDescription = (level: DifficultyLevel): string => {
  switch (level) {
    case DifficultyLevel.Level1:
      return "Level 1 (Beginner): Basic vocabulary for children or absolute beginners. Concrete nouns, simple verbs. (e.g., Apple, Run, Blue).";
    case DifficultyLevel.Level2:
      return "Level 2 (Elementary): Daily conversation words, school vocabulary. Simple abstract concepts. (e.g., Friend, Decide, Heavy).";
    case DifficultyLevel.Level3:
      return "Level 3 (Intermediate): Standard text coverage, newspapers, work emails. (e.g., Solution, Maintain, Typical).";
    case DifficultyLevel.Level4:
      return "Level 4 (Advanced): Academic, professional, and nuanced vocabulary. (e.g., Hypothesis, Substantial, Ambiguous).";
    case DifficultyLevel.Level5:
      return "Level 5 (Mastery): GRE/SAT level, literature, rare but precise words. (e.g., Esoteric, Cacophony, Ubiquitous).";
    default:
      return "Intermediate English vocabulary.";
  }
};

export const fetchVocabularyBatch = async (level: DifficultyLevel, count: number = 3): Promise<WordData[]> => {
  const levelDesc = getLevelDescription(level);
  
  const prompt = `
    Generate ${count} distinct, useful English vocabulary words based on this difficulty: "${levelDesc}".
    
    For each word, strictly provide:
    1. The Word itself.
    2. Its IPA transcription.
    3. A concise definition in Simplified Chinese.
    4. Part of speech (abbr).
    5. An example sentence in English that fits the level.
    6. A "Natural Phonics" breakdown. 
       - Map specific letters (graphemes) to sounds (phonemes).
       - **CRITICAL**: Provide a 'reading' field for each part. This is a rough spelling used to force a Text-To-Speech engine to pronounce just that sound.
         - Consonants: 'b' -> 'buh', 'd' -> 'duh', 'k' -> 'kuh'.
         - Digraphs: 'ph' -> 'ff', 'sh' -> 'shh', 'nk' -> 'ngk', 'tion' -> 'shun'.
         - Vowels: 'a' (apple) -> 'ah', 'a' (cake) -> 'ay'.
       - Example "drink": 
         [
           {"grapheme": "d", "phoneme": "d", "type": "consonant", "reading": "duh"}, 
           {"grapheme": "r", "phoneme": "r", "type": "consonant", "reading": "ruhh"}, 
           {"grapheme": "i", "phoneme": "ɪ", "type": "vowel", "reading": "ih"},
           {"grapheme": "nk", "phoneme": "ŋk", "type": "combo", "reading": "ngk"}
         ]
    
    Ensure the output is a valid JSON array matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: WordResponseSchema,
        temperature: 0.8,
      },
    });

    const text = response.text;
    if (!text) return [];

    const data = JSON.parse(text) as WordData[];
    return data;
  } catch (error) {
    console.error("Error fetching vocabulary:", error);
    throw error;
  }
};