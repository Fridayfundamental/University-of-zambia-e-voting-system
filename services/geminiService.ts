// Fix: Implement Gemini service according to guidelines
import { GoogleGenAI } from "@google/genai";

// Ensure process.env.API_KEY is available.
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: apiKey! });

export const getGeminiResponse = async (prompt: string, systemInstruction?: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      ...(systemInstruction && { 
        config: {
          systemInstruction: systemInstruction,
        }
      }),
    });
    return response.text;
  } catch (error) {
    console.error("Error getting response from Gemini:", error);
    return "Sorry, I encountered an error. Please try again.";
  }
};
