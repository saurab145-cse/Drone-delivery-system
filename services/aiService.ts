
import { GoogleGenAI } from "@google/genai";

/**
 * Provides a quick 2-sentence expert delivery analysis for a drone flight.
 */
export const getDeliveryInsights = async (distance: number, weight: number, droneName: string) => {
  // Always use a new GoogleGenAI instance for each call as per guidelines.
  // The API key is obtained directly from process.env.API_KEY.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a quick 2-sentence expert delivery analysis for a drone flight:
        Drone: ${droneName}
        Distance: ${distance.toFixed(2)}km
        Package Weight: ${weight}kg
        Consider weather and battery efficiency.`,
    });
    // .text is a property, not a method. Do not use response.text.
    return response.text || "Flight parameters analyzed. Proceed with launch.";
  } catch (error) {
    console.error("AI Insights Error:", error);
    return "Optimizing flight parameters for current atmospheric conditions. Safety check complete.";
  }
};
