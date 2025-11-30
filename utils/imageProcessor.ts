import { GoogleGenAI } from "@google/genai";

export async function extractSegmentsFromImage(base64Data: string): Promise<string> {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Remove header if present (data:image/png;base64,...) to get just the base64 string
  const base64Image = base64Data.includes('base64,') 
    ? base64Data.split('base64,')[1] 
    : base64Data;

  const prompt = `
    Analyze this Bill of Materials / Cutting List table. 
    Extract the data into a simple text format for pipe cutting optimization.

    Look for these columns:
    1. Position/Mark/Label (e.g., "POS.", "MARK", "ITEM", "X/1")
    2. Quantity (e.g., "Q.TY", "QTY")
    3. Length (e.g., "LENGTH", "DIMENSION", "L")

    Rules for extraction:
    - Format each line as: LABEL = LENGTH x QTY
    - If QTY is 1, you can format as: LABEL = LENGTH
    - LENGTH handling: 
      - If the length column contains an addition (e.g., "522 +100"), output the SUM (e.g., 622).
      - Remove units like "mm".
      - Ensure length is a single numeric value.
    - Ignore header rows or footer text.
    - Return ONLY the raw text list. Do not use Markdown code blocks.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { 
            inlineData: { 
              mimeType: 'image/png', 
              data: base64Image 
            } 
          },
          { text: prompt }
        ]
      }
    });
    
    return response.text ? response.text.trim() : "";
  } catch (error) {
    console.error("Error extracting text from image:", error);
    throw new Error("Failed to process image. Please ensure the image is clear.");
  }
}