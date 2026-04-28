import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface PivotDetectionResult {
  headerRowIndex: number;
  confidence: number;
  reasoning: string;
  suggestedHeaders: string[];
}

export async function detectHeaderPivot(rows: any[][]): Promise<PivotDetectionResult> {
  const model = "gemini-3-flash-preview";
  
  // Prepare a snippet of the first 20 rows for analysis
  const rowSnippet = rows.slice(0, 20).map((row, index) => ({
    index,
    data: row.map(cell => String(cell || '').substring(0, 50))
  }));

  const prompt = `Analyze these spreadsheet rows and identify which row index is most likely to be the "Header Row" (the row containing column titles). 
  Spreadsheets often have empty rows or preamble metadata (titles, dates) at the top.
  Return the index of the header row and suggested cleaned headers.
  
  Rows provided:
  ${JSON.stringify(rowSnippet, null, 2)}`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        systemInstruction: `You are an expert data engineer specialized in identifying the "Pivot Row" (Header Row) in messy spreadsheets.
    A messy spreadsheet often contains:
    - Empty rows at the top.
    - Preamble metadata (e.g., Report Title, Date, Author, Notes).
    - Merged cells or descriptive text before the actual table starts.
    
    The Pivot Row is defined as the row where the column headers live. It is usually the first row that contains a high concentration of unique, non-numeric strings that look like field names (e.g., "ID", "Name", "Revenue", "Start Date").
    
    Your task:
    1. Identify the 0-based index of this Header Row.
    2. Provide a brief reasoning explaining why this row was chosen.
    3. Suggest cleaned headers (removing extra spaces or artifacts).
    4. Provide a confidence score.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headerRowIndex: { type: Type.INTEGER, description: "The 0-based index of the row that contains the headers" },
            confidence: { type: Type.NUMBER, description: "Confidence score from 0 to 1" },
            reasoning: { type: Type.STRING, description: "Brief explanation of why this row was chosen" },
            suggestedHeaders: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Cleaned header names found in that row"
            }
          },
          required: ["headerRowIndex", "confidence", "reasoning", "suggestedHeaders"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result;
  } catch (error) {
    console.error("Gemini Detection Error:", error);
    throw error;
  }
}
