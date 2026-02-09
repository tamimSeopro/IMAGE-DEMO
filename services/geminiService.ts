import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A catchy, SEO-friendly title for the image.",
    },
    subject: {
      type: Type.STRING,
      description: "The main subject matter of the image.",
    },
    rating: {
      type: Type.NUMBER,
      description: "A quality rating from 1 to 5 based on composition, lighting, and SEO potential.",
    },
    tags: {
      type: Type.STRING,
      description: "Exactly 100 SEO-optimized keywords/tags relevant to the image, separated strictly by a semicolon and a space (e.g. 'tag1; tag2; tag3').",
    },
    comments: {
      type: Type.STRING,
      description: "A detailed description suitable for file metadata (XPComment).",
    },
    caption: {
      type: Type.STRING,
      description: "A short, contextual caption for the image.",
    },
    alternativeText: {
      type: Type.STRING,
      description: "Descriptive text for the image, suitable for the HTML alt attribute (accessibility).",
    },
  },
  required: ["title", "subject", "rating", "tags", "comments", "caption", "alternativeText"],
};

export const analyzeImage = async (base64Image: string, mimeType: string): Promise<AnalysisResult> => {
  try {
    // Switch to gemini-3-flash-preview which supports JSON mode and multimodal inputs (image analysis)
    const modelId = "gemini-3-flash-preview";

    const prompt = `
      You are an expert Image SEO Specialist for 'tamimseopro'. 
      Analyze the provided image deeply.
      
      Requirements:
      1. Title: Create a high-ranking SEO title.
      2. Subject: Identify the core subject.
      3. Rating: Give a quality score (1-5).
      4. Tags: Generate EXACTLY 100 relevant, high-traffic SEO tags. Separated by semicolon (;).
      5. Comments: Write a comprehensive description for file metadata.
      6. Caption: Write a concise caption suitable for displaying under the image.
      7. Alternative Text: Write an accessibility-focused description for screen readers.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.4,
      },
    });

    if (!response.text) {
      throw new Error("No response received from Gemini.");
    }

    const data = JSON.parse(response.text) as AnalysisResult;
    return data;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};