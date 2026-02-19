import { GoogleGenAI, Type } from "@google/genai";
import { SoilType, SeasonType, CropSuggestion, Language } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCropSuggestions = async (
  soil: SoilType,
  season: SeasonType,
  location: string,
  language: Language
): Promise<CropSuggestion[]> => {
  try {
    const langName = language === 'ta' ? 'Tamil' : 'English';
    
    const prompt = `
      You are Smart Crop, a friendly and expert agricultural assistant.
      The user is located in or near "${location}".
      They have "${soil}" soil and the current season is "${season}".
      
      Please suggest 6 of the best crops, fruits, or plants suitable for these specific conditions.
      For each suggestion, provide a brief description, a friendly reason why it's a good match, and a quick care tip.
      
      IMPORTANT: Provide the response content (values) in **${langName}** language. 
      However, the JSON keys (name, description, suitabilityReason, careTip) MUST remain in English.
      
      Keep the tone human-like, encouraging, and helpful.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: `Common name of the crop/plant in ${langName}` },
              description: { type: Type.STRING, description: `Short description of the plant in ${langName}` },
              suitabilityReason: { type: Type.STRING, description: `Why it fits the soil/location/season in ${langName}` },
              careTip: { type: Type.STRING, description: `A one-sentence care tip in ${langName}` },
            },
            required: ["name", "description", "suitabilityReason", "careTip"],
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as CropSuggestion[];
    }
    
    throw new Error("No data returned from AI");
  } catch (error) {
    console.error("Error fetching crop suggestions:", error);
    // Fallback or re-throw
    throw error;
  }
};