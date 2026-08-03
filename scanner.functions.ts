import { createServerFn } from "@tanstack/react-start";

export type PlantScanResult = {
  plantName: string;
  scientificName: string;
  healthScore: number;
  diseaseName: string | null;
  severityLevel: "none" | "mild" | "moderate" | "severe";
  causes: string[];
  symptoms: string[];
  treatmentRecommendations: string[];
  preventionMeasures: string[];
  fertilizerSuggestions: string;
  wateringSchedule: string;
  sunlightRequirements: string;
  environmentalRecommendations: string;
};

export const analyzePlant = createServerFn({ method: "POST" })
  .inputValidator((data: { imageBase64: string; filename: string }) => data)
  .handler(async ({ data }): Promise<{ error: string } | { result: PlantScanResult }> => {
    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    if (!LOVABLE_API_KEY) {
      return { error: "AI service not configured. Please add LOVABLE_API_KEY." };
    }

    try {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-pro",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `You are an expert botanist and plant pathologist. Analyze the uploaded plant image carefully.

Provide a detailed JSON response with the following structure:
{
  "plantName": "Common plant name",
  "scientificName": "Binomial scientific name",
  "healthScore": 85,
  "diseaseName": "Name of disease or null if healthy",
  "severityLevel": "none|mild|moderate|severe",
  "causes": ["cause 1", "cause 2"],
  "symptoms": ["symptom 1", "symptom 2"],
  "treatmentRecommendations": ["recommendation 1", "recommendation 2"],
  "preventionMeasures": ["measure 1", "measure 2"],
  "fertilizerSuggestions": "fertilizer advice",
  "wateringSchedule": "watering advice",
  "sunlightRequirements": "sunlight advice",
  "environmentalRecommendations": "environment advice"
}

Be thorough, accurate, and practical. If the plant looks healthy, set diseaseName to null and severityLevel to "none". Health score should be 0-100.`,
                },
                {
                  type: "image_url",
                  image_url: { url: data.imageBase64 },
                },
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        return { error: `AI analysis failed: ${response.status} ${text}` };
      }

      const result = await response.json();
      const content = result.choices?.[0]?.message?.content || "";

      // Extract JSON from markdown code blocks if present
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || content.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : content;

      let parsed: PlantScanResult;
      try {
        parsed = JSON.parse(jsonStr);
      } catch {
        // Fallback: try to find any JSON object in the response
        const anyJson = content.match(/\{[\s\S]*\}/);
        if (anyJson) {
          parsed = JSON.parse(anyJson[0]);
        } else {
          return { error: "Could not parse AI response. Please try again." };
        }
      }

      return { result: parsed };
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Unknown error" };
    }
  });
