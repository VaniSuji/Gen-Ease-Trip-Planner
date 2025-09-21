
import { GoogleGenAI, Type } from "@google/genai";
import { TripParams, Itinerary } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    tripTitle: { 
        type: Type.STRING,
        description: "A creative and catchy title for the trip, e.g., 'An Adventurous Week in Costa Rica'."
    },
    destinationSafetyRating: {
        type: Type.INTEGER,
        description: "A safety rating for the destination on a scale of 1 (Poor) to 5 (Excellent)."
    },
    destinationSafetyNote: { 
        type: Type.STRING,
        description: "A brief, helpful safety tip or note about the destination."
    },
    totalEstimatedCost: { 
        type: Type.NUMBER,
        description: "The sum of all estimated costs for activities, rounded to the nearest whole number."
    },
    days: {
      type: Type.ARRAY,
      description: "An array of daily plans for the trip.",
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.INTEGER, description: "The day number, starting from 1." },
          date: { type: Type.STRING, description: "The specific date for this day's plan." },
          title: { type: Type.STRING, description: "A short, thematic title for the day, e.g., 'Cultural Immersion in Kyoto'." },
          activities: {
            type: Type.ARRAY,
            description: "A list of activities planned for the day.",
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING, description: "Suggested time for the activity, e.g., '9:00 AM' or 'Evening'." },
                description: { type: Type.STRING, description: "A detailed description of the activity." },
                estimatedCost: { type: Type.NUMBER, description: "Estimated cost for this activity in INR." },
              },
               required: ["time", "description", "estimatedCost"],
            },
          },
        },
        required: ["day", "date", "title", "activities"],
      },
    },
  },
  required: ["tripTitle", "destinationSafetyRating", "destinationSafetyNote", "totalEstimatedCost", "days"],
};


export const generateItinerary = async (params: TripParams): Promise<Itinerary> => {
  const prompt = `
    Act as an expert travel agent. Create a personalized, end-to-end travel itinerary based on the following details.

    - Destination: ${params.to}
    - Origin: ${params.from}
    - Departure Date: ${params.departureDate}
    - Return Date: ${params.returnDate}
    - Number of Travelers: ${params.travelers}
    - Mode of Transport to Destination: ${params.transportMode}
    - Travel Class: ${params.travelClass}
    - Total Budget (INR) for activities and local expenses (excluding primary transport and accommodation): ₹${params.budget}
    - Primary Interests: ${params.interests.join(', ')}

    Please generate a detailed day-by-day plan. For each activity, include a suggested time, a brief description, and an estimated cost in INR. 
    The sum of all activity costs should be realistic and fall within the provided budget.
    Also provide a safety rating on a scale of 1 to 5 (1=Poor, 5=Excellent) and a crucial safety tip for the destination.
    The output must be in the structured JSON format I've requested. Do not output markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    const jsonText = response.text.trim();
    const itineraryData = JSON.parse(jsonText) as Itinerary;
    
    // Basic validation
    if (!itineraryData.tripTitle || !itineraryData.days || !Array.isArray(itineraryData.days) || itineraryData.destinationSafetyRating === undefined) {
        throw new Error("Invalid itinerary structure received from API.");
    }

    return itineraryData;
  } catch (error) {
    console.error("Error generating itinerary:", error);
    throw new Error("Failed to parse or receive valid data from the AI model.");
  }
};

export const validateInterest = async (interest: string): Promise<boolean> => {
  const prompt = `Is the phrase "${interest}" a valid, correctly spelled, and meaningful travel-related interest, activity, or preference? The phrase can be a single word or multiple words. Answer with only a single word: YES or NO.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0,
        thinkingConfig: { thinkingBudget: 0 }, // Faster response for simple validation
      },
    });

    const resultText = response.text.trim().toUpperCase();
    return resultText.includes('YES');

  } catch (error) {
    console.error(`Error validating interest "${interest}":`, error);
    // Fail-open strategy: If the API call fails, assume the interest is valid to not block the user.
    return true; 
  }
};
