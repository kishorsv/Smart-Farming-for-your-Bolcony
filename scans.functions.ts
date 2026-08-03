import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { PlantScanResult } from "./scanner.functions";

export const saveScan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { result: PlantScanResult; imageUrl?: string | null }) => data)
  .handler(async ({ data, context }) => {
    const { result, imageUrl } = data;
    const { error, data: row } = await context.supabase
      .from("plant_scans")
      .insert({
        user_id: context.userId,
        image_url: imageUrl ?? null,
        species: result.scientificName,
        common_name: result.plantName,
        health_score: result.healthScore,
        disease: result.diseaseName,
        treatment: result.treatmentRecommendations.join("\n"),
        care_guide: [
          `Watering: ${result.wateringSchedule}`,
          `Sunlight: ${result.sunlightRequirements}`,
          `Fertilizer: ${result.fertilizerSuggestions}`,
          `Environment: ${result.environmentalRecommendations}`,
        ].join("\n"),
        raw_result: result as never,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

export const listMyScans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("plant_scans")
      .select("id, created_at, common_name, species, health_score, disease, image_url")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return { scans: data ?? [] };
  });
