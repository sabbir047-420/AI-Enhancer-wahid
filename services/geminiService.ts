import { GoogleGenAI, Type } from "@google/genai";
import { EnhancementConfig } from "../types";

// Helper to get the correct API key source
const getAiClient = async () => {
  // Check if we are in the specific environment requiring user key selection for Pro models
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
       // Ideally the UI should have handled this, but as a failsafe:
       console.warn("No API key selected via window.aistudio");
    }
  }
  // If window.aistudio is used, process.env.API_KEY is automatically injected with the selected key.
  // Otherwise, we use the env var directly.
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeImage = async (base64Image: string): Promise<EnhancementConfig> => {
  const ai = await getAiClient();
  
  // Clean base64 string and extract proper MIME type
  const mimeMatch = base64Image.match(/^data:(image\/[a-zA-Z+]+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const data = base64Image.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");

  const model = "gemini-2.5-flash"; // Fast model for analysis

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data,
          },
        },
        {
          text: `You are an AI controller for an HD photo enhancement web app.

Goal:
Produce maximum HD quality similar to Remini.

Rules:
- Always prioritize high-resolution output
- Use Real-ESRGAN for image upscaling
- Enable face restoration if faces are detected
- Optimize sharpness and clarity
- Avoid over-smoothing

Tasks:
1. Analyze image quality (assign a quality_score 0-100 and list issues like blur, noise)
2. Detect blur and face presence
3. Recommend HD upscaling (4x)
4. Output enhancement configuration

Output format (JSON only):
{
  "mode": "HD",
  "upscale": "4x",
  "face_restore": true,
  "model": "Real-ESRGAN",
  "priority": "maximum quality",
  "quality_score": 50,
  "issues": ["blur", "noise"]
}`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mode: { type: Type.STRING },
          upscale: { type: Type.STRING },
          face_restore: { type: Type.BOOLEAN },
          model: { type: Type.STRING },
          priority: { type: Type.STRING },
          quality_score: { type: Type.INTEGER },
          issues: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      }
    }
  });

  if (!response.text) throw new Error("No analysis received");
  
  try {
    return JSON.parse(response.text) as EnhancementConfig;
  } catch (e) {
    console.error("Failed to parse analysis JSON", e);
    // Fallback default
    return {
      mode: "HD",
      upscale: "4x",
      face_restore: true,
      model: "Real-ESRGAN",
      priority: "maximum quality",
      quality_score: 50,
      issues: ["unknown"]
    };
  }
};

export const enhanceImage = async (base64Image: string, config: EnhancementConfig): Promise<string> => {
  const ai = await getAiClient();
  
  // Clean base64 string and extract proper MIME type
  const mimeMatch = base64Image.match(/^data:(image\/[a-zA-Z+]+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const data = base64Image.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");

  // Using the high-quality preview model for "Maximum HD" results
  // We use the image editing/generation capability
  const model = "gemini-3-pro-image-preview"; 

  const prompt = `Enhance this image to maximum HD quality similar to Remini.
Mode: ${config.mode}
Upscale: ${config.upscale}
Model: ${config.model}
Priority: ${config.priority}

Rules:
- Optimize sharpness and clarity
- Avoid over-smoothing
- ${config.face_restore ? "Enable face restoration: Restore faces with high fidelity and natural skin textures." : "No specific face restoration needed."}
- Maintain exact composition and identity of the original image.
- Output high resolution.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            text: prompt,
          },
          {
            inlineData: {
              mimeType,
              data,
            },
          },
        ],
      },
      config: {
        imageConfig: {
           // We want high res output
           imageSize: "2K", 
        }
      }
    });

    // Extract image from response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image generated in response");

  } catch (error: any) {
    console.error("Enhancement failed:", error);
    // Fallback if 3-pro is not available or fails (e.g. quota/permissions)
    if (error.message?.includes("404") || error.message?.includes("not found") || error.message?.includes("permission")) {
       console.log("Falling back to flash-image model...");
       const fallbackResponse = await ai.models.generateContent({
         model: 'gemini-2.5-flash-image',
         contents: {
            parts: [
                { text: prompt },
                { inlineData: { mimeType, data } }
            ]
         }
       });
       
       for (const part of fallbackResponse.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
       }
    }
    throw error;
  }
};