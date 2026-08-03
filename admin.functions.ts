import { createServerFn } from "@tanstack/react-start";

export const testAiConnection = createServerFn({ method: "POST" }).handler(
  async (): Promise<
    | { ok: true; model: string; reply: string }
    | { ok: false; error: string; status?: number }
  > => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) return { ok: false, error: "LOVABLE_API_KEY not configured" };

    const model = "openai/gpt-5";
    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: "Respond in one short sentence." },
            { role: "user", content: "Say 'Connection OK' and name yourself." },
          ],
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        return { ok: false, error: text || res.statusText, status: res.status };
      }
      const json = await res.json();
      const reply = json.choices?.[0]?.message?.content ?? "(no content)";
      return { ok: true, model, reply };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Unknown error" };
    }
  },
);

// ============================================================
// Indian Plant Database — taxonomy of categories & subcategories
// ============================================================
export const INDIAN_PLANT_CATEGORIES: Record<string, string[]> = {
  Trees: [
    "Timber Trees", "Fruit Trees", "Sacred Trees", "Forest Trees", "Avenue Trees",
    "Ornamental Trees", "Medicinal Trees", "Evergreen Trees", "Deciduous Trees",
    "Mangrove Trees", "Shade Trees", "Bamboo Trees",
  ],
  Shrubs: ["Flowering Shrubs", "Ornamental Shrubs", "Medicinal Shrubs", "Native Shrubs", "Hedge Shrubs"],
  Herbs: ["Culinary Herbs", "Medicinal Herbs", "Aromatic Herbs", "Wild Herbs"],
  "Flowering Plants": ["Annual Flowers", "Biennial Flowers", "Perennial Flowers", "Wild Flowers", "Garden Flowers", "Exotic Flowers"],
  "Medicinal Plants": ["Ayurvedic Plants", "Siddha Plants", "Unani Plants", "Tribal Medicinal Plants"],
  "Fruit Plants": ["Tropical Fruits", "Citrus Fruits", "Berry Fruits", "Dry Fruits", "Orchard Fruits"],
  "Vegetable Plants": ["Leafy Vegetables", "Root Vegetables", "Tuber Vegetables", "Fruit Vegetables", "Legume Vegetables"],
  Grasses: ["Lawn Grasses", "Fodder Grasses", "Wetland Grasses", "Native Grasses"],
  Bamboo: ["Clumping Bamboo", "Running Bamboo", "Decorative Bamboo"],
  Climbers: ["Flowering Climbers", "Fruit Climbers", "Medicinal Climbers"],
  Creepers: ["Ground Creepers", "Ornamental Creepers"],
  Succulents: ["Desert Succulents", "Tropical Succulents"],
  Cacti: ["Desert Cacti", "Ornamental Cacti"],
  Palms: ["Coconut Palm", "Date Palm", "Ornamental Palm", "Fan Palm"],
  "Aquatic Plants": ["Floating Plants", "Submerged Plants", "Emergent Plants"],
  Ferns: ["Tree Ferns", "Aquatic Ferns", "Ornamental Ferns"],
  Orchids: ["Himalayan Orchids", "Tropical Orchids", "Epiphytic Orchids", "Terrestrial Orchids"],
  Conifers: ["Pine Species", "Cedar Species", "Cypress Species"],
  Mangroves: ["Red Mangroves", "Black Mangroves", "White Mangroves"],
  Spices: ["Pepper", "Cardamom", "Cinnamon", "Clove", "Nutmeg", "Turmeric", "Ginger", "Coriander", "Cumin", "Fenugreek"],
  "Plantation Crops": ["Tea", "Coffee", "Rubber", "Cocoa", "Arecanut", "Coconut"],
  Cereals: ["Rice", "Wheat", "Maize", "Barley", "Sorghum", "Millets"],
  Pulses: ["Chickpea", "Pigeon Pea", "Green Gram", "Black Gram", "Lentil", "Kidney Bean"],
  "Oilseed Crops": ["Groundnut", "Mustard", "Sesame", "Sunflower", "Soybean", "Castor"],
  "Fiber Crops": ["Cotton", "Jute", "Flax", "Hemp"],
  "Aromatic Plants": ["Lemongrass", "Citronella", "Vetiver", "Patchouli", "Mint"],
  "Indoor Plants": ["Air Purifying Plants", "Decorative Plants", "Low Light Plants"],
  "Bonsai Plants": ["Ficus Bonsai", "Juniper Bonsai", "Pine Bonsai"],
  "Rare Plants": ["Endangered Plants", "Threatened Plants", "Endemic Plants"],
};

export const getPlantCategories = createServerFn({ method: "GET" }).handler(
  async () => INDIAN_PLANT_CATEGORIES,
);

export const getPlantsCount = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { count, error } = await supabaseAdmin
    .from("plants")
    .select("*", { count: "exact", head: true });
  if (error) return { count: 0, error: error.message };
  return { count: count ?? 0 };
});

type GeneratedPlant = {
  slug?: string;
  plant_name?: string;
  scientific_name: string;
  family?: string;
  genus?: string;
  species?: string;
  common_names?: string[];
  local_names?: string[];
  hindi_name?: string;
  tamil_name?: string;
  telugu_name?: string;
  kannada_name?: string;
  malayalam_name?: string;
  marathi_name?: string;
  bengali_name?: string;
  gujarati_name?: string;
  category?: string;
  subcategory?: string;
  description?: string;
  habitat?: string;
  native_region?: string;
  states_found?: string[];
  flower_color?: string;
  leaf_shape?: string;
  leaf_color?: string;
  fruit_type?: string;
  seed_type?: string;
  root_type?: string;
  height?: string;
  width?: string;
  growth_rate?: string;
  lifespan?: string;
  water_requirement?: string;
  sunlight_requirement?: string;
  soil_type?: string;
  temperature_range?: string;
  humidity_requirement?: string;
  flowering_season?: string;
  fruiting_season?: string;
  medicinal_uses?: string[];
  ayurvedic_uses?: string[];
  economic_uses?: string[];
  culinary_uses?: string[];
  toxicity?: string;
  conservation_status?: string;
  care_instructions?: string;
  image_url?: string;
  thumbnail_url?: string;
  gallery_images?: string[];
  ai_tags?: string[];
};

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);

export const generatePlantsWithAi = createServerFn({ method: "POST" })
  .inputValidator((data: { count: number; category?: string; subcategory?: string; topic?: string }) => ({
    count: Math.min(Math.max(1, Math.floor(data.count)), 25),
    category: data.category?.slice(0, 80) || "",
    subcategory: data.subcategory?.slice(0, 80) || "",
    topic: (data.topic ?? "").slice(0, 200),
  }))
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; inserted: number; skipped: number; plants: { slug: string; scientific_name: string; category: string | null }[] }
      | { ok: false; error: string }
    > => {
      const key = process.env.LOVABLE_API_KEY;
      if (!key) return { ok: false, error: "LOVABLE_API_KEY not configured" };

      const focus =
        data.subcategory || data.category || data.topic || "popular Indian plants";

      // Avoid duplicates: fetch a sample of existing scientific names to exclude
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: existing } = await supabaseAdmin
        .from("plants")
        .select("scientific_name")
        .eq("category", data.category || "")
        .limit(200);
      const existingNames = (existing ?? []).map((r) => r.scientific_name).filter(Boolean);

      const prompt = `Generate exactly ${data.count} REAL plant species native to or commonly cultivated in India.
Focus: "${focus}".
${data.category ? `Category: "${data.category}".` : ""}
${data.subcategory ? `Subcategory: "${data.subcategory}".` : ""}
${existingNames.length ? `EXCLUDE these already-known species (do not repeat any of them):\n${existingNames.slice(0, 100).join(", ")}` : ""}

Return ONLY a JSON array (no markdown, no commentary). Each object MUST follow this exact shape:
{
  "slug": "kebab-case-unique-id",
  "plant_name": "Common English name",
  "scientific_name": "Genus species",
  "family": "Family",
  "genus": "Genus",
  "species": "species",
  "common_names": ["..."],
  "local_names": ["..."],
  "hindi_name": "Hindi name in English script",
  "tamil_name": "Tamil name in English script",
  "telugu_name": "Telugu name in English script",
  "kannada_name": "Kannada name in English script",
  "malayalam_name": "Malayalam name in English script",
  "marathi_name": "Marathi name in English script",
  "bengali_name": "Bengali name in English script",
  "gujarati_name": "Gujarati name in English script",
  "category": "${data.category || "..."}",
  "subcategory": "${data.subcategory || "..."}",
  "description": "2-3 factual sentences",
  "habitat": "...",
  "native_region": "...",
  "states_found": ["Kerala","Tamil Nadu"],
  "flower_color": "...",
  "leaf_shape": "...",
  "leaf_color": "...",
  "fruit_type": "...",
  "seed_type": "...",
  "root_type": "...",
  "height": "e.g. 5-10 m",
  "width": "e.g. 2-4 m",
  "growth_rate": "slow/medium/fast",
  "lifespan": "e.g. 50+ years",
  "water_requirement": "low/medium/high + specifics",
  "sunlight_requirement": "full sun / partial shade ...",
  "soil_type": "well-drained loamy ...",
  "temperature_range": "e.g. 20-35 C",
  "humidity_requirement": "...",
  "flowering_season": "e.g. March-May",
  "fruiting_season": "e.g. June-August",
  "medicinal_uses": ["..."],
  "ayurvedic_uses": ["..."],
  "economic_uses": ["..."],
  "culinary_uses": ["..."],
  "toxicity": "Non-toxic / Toxic to ...",
  "conservation_status": "LC/NT/VU/EN/CR/Not Evaluated",
  "care_instructions": "Specific actionable care guide",
  "image_url": "https://upload.wikimedia.org/... (real Wikimedia Commons URL)",
  "thumbnail_url": "https://upload.wikimedia.org/... (thumb URL)",
  "gallery_images": ["https://..."],
  "ai_tags": ["leaf-shape:ovate","flower-color:white",...]
}
RULES:
- Use ONLY real, accurate botanical data. No fictional species.
- All names must be unique. Use lowercase kebab-case slugs.
- Output a single JSON array. No prose. No markdown fences.`;

      let plants: GeneratedPlant[];
      try {
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "openai/gpt-5",
            messages: [
              { role: "system", content: "You are a precise botanical database for Indian flora. Output strict JSON arrays only. Never invent species." },
              { role: "user", content: prompt },
            ],
          }),
        });
        if (!res.ok) {
          const text = await res.text();
          if (res.status === 429) return { ok: false, error: "AI rate limit reached. Please wait a minute and try again." };
          if (res.status === 402) return { ok: false, error: "AI credits exhausted. Please add credits in workspace billing." };
          return { ok: false, error: `AI error ${res.status}: ${text}` };
        }
        const json = await res.json();
        const content: string = json.choices?.[0]?.message?.content ?? "";
        const match = content.match(/\[[\s\S]*\]/);
        const raw = match ? match[0] : content;
        plants = JSON.parse(raw);
        if (!Array.isArray(plants)) throw new Error("AI did not return an array");
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Parse error" };
      }

      const rows = plants
        .filter((p) => p && p.scientific_name)
        .map((p) => ({
          slug: slugify(p.slug || p.scientific_name),
          scientific_name: p.scientific_name,
          common_names: Array.isArray(p.common_names) ? p.common_names : [],
          family: p.family ?? null,
          genus: p.genus ?? null,
          species: p.species ?? null,
          description: p.description ?? null,
          category: data.category || p.category || null,
          subcategory: data.subcategory || p.subcategory || null,
          hindi_name: p.hindi_name ?? null,
          tamil_name: p.tamil_name ?? null,
          telugu_name: p.telugu_name ?? null,
          kannada_name: p.kannada_name ?? null,
          malayalam_name: p.malayalam_name ?? null,
          marathi_name: p.marathi_name ?? null,
          bengali_name: p.bengali_name ?? null,
          gujarati_name: p.gujarati_name ?? null,
          local_names: Array.isArray(p.local_names) ? p.local_names : null,
          habitat: p.habitat ?? null,
          native_region: p.native_region ?? null,
          states_found: Array.isArray(p.states_found) ? p.states_found : null,
          flower_color: p.flower_color ?? null,
          leaf_shape: p.leaf_shape ?? null,
          leaf_color: p.leaf_color ?? null,
          fruit_type: p.fruit_type ?? null,
          seed_type: p.seed_type ?? null,
          root_type: p.root_type ?? null,
          height: p.height ?? null,
          width: p.width ?? null,
          growth_rate: p.growth_rate ?? null,
          lifespan: p.lifespan ?? null,
          water_requirement: p.water_requirement ?? null,
          sunlight_requirement: p.sunlight_requirement ?? null,
          soil_type: p.soil_type ?? null,
          temperature_range: p.temperature_range ?? null,
          humidity_requirement: p.humidity_requirement ?? null,
          flowering_season: p.flowering_season ?? null,
          fruiting_season: p.fruiting_season ?? null,
          medicinal_uses: Array.isArray(p.medicinal_uses) ? p.medicinal_uses : null,
          ayurvedic_uses: Array.isArray(p.ayurvedic_uses) ? p.ayurvedic_uses : null,
          economic_uses: Array.isArray(p.economic_uses) ? p.economic_uses : null,
          culinary_uses: Array.isArray(p.culinary_uses) ? p.culinary_uses : null,
          toxicity: p.toxicity ?? null,
          conservation_status: p.conservation_status ?? null,
          care_instructions: p.care_instructions ?? null,
          image_url: p.image_url ?? null,
          thumbnail_url: p.thumbnail_url ?? null,
          gallery_images: Array.isArray(p.gallery_images) ? p.gallery_images : null,
          ai_tags: Array.isArray(p.ai_tags) ? p.ai_tags : null,
          care: (null) as never,
          regional_names: (null) as never,
          source: "ai-gpt5",
        }));

      if (rows.length === 0) return { ok: false, error: "No valid plants generated" };

      const { data: inserted, error } = await supabaseAdmin
        .from("plants")
        .upsert(rows, { onConflict: "slug", ignoreDuplicates: true })
        .select("slug, scientific_name, category");

      if (error) return { ok: false, error: error.message };

      return {
        ok: true,
        inserted: inserted?.length ?? 0,
        skipped: rows.length - (inserted?.length ?? 0),
        plants: inserted ?? [],
      };
    },
  );

// ============================================================
// Export plants — MongoDB JSON / SQL / CSV
// ============================================================
type ExportFormat = "mongo" | "sql" | "csv";

const csvEscape = (v: unknown): string => {
  if (v === null || v === undefined) return "";
  const s = Array.isArray(v) ? v.join("|") : typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const sqlEscape = (v: unknown): string => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (Array.isArray(v)) {
    const inner = v.map((x) => `"${String(x).replace(/"/g, '\\"')}"`).join(",");
    return `'{${inner.replace(/'/g, "''")}}'`;
  }
  if (typeof v === "object") return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
  return `'${String(v).replace(/'/g, "''")}'`;
};

export const exportPlants = createServerFn({ method: "POST" })
  .inputValidator((d: { format: ExportFormat }) => ({
    format: (["mongo", "sql", "csv"] as const).includes(d.format) ? d.format : "mongo",
  }))
  .handler(async ({ data }): Promise<{ ok: true; filename: string; mime: string; content: string; count: number } | { ok: false; error: string }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const all: Record<string, unknown>[] = [];
    const pageSize = 1000;
    let from = 0;
    while (true) {
      const { data: rows, error } = await supabaseAdmin
        .from("plants")
        .select("*")
        .order("scientific_name", { ascending: true })
        .range(from, from + pageSize - 1);
      if (error) return { ok: false, error: error.message };
      if (!rows || rows.length === 0) break;
      all.push(...(rows as Record<string, unknown>[]));
      if (rows.length < pageSize) break;
      from += pageSize;
    }

    if (all.length === 0) return { ok: false, error: "No plants to export" };

    if (data.format === "mongo") {
      // MongoDB Extended JSON (import via `mongoimport --jsonArray`)
      const docs = all.map((r) => ({ ...r, _id: r.id }));
      return {
        ok: true,
        filename: `verdiq-plants-${all.length}.mongo.json`,
        mime: "application/json",
        content: JSON.stringify(docs, null, 2),
        count: all.length,
      };
    }

    if (data.format === "csv") {
      const cols = Object.keys(all[0]);
      const header = cols.map(csvEscape).join(",");
      const body = all.map((r) => cols.map((c) => csvEscape(r[c])).join(",")).join("\n");
      return {
        ok: true,
        filename: `verdiq-plants-${all.length}.csv`,
        mime: "text/csv",
        content: `${header}\n${body}\n`,
        count: all.length,
      };
    }

    // SQL
    const cols = Object.keys(all[0]);
    const colList = cols.map((c) => `"${c}"`).join(", ");
    const values = all
      .map((r) => `(${cols.map((c) => sqlEscape(r[c])).join(", ")})`)
      .join(",\n");
    const sql = `-- Verdiq AI Indian Plant Database Export (${all.length} rows)\n-- Generated ${new Date().toISOString()}\nBEGIN;\nINSERT INTO plants (${colList}) VALUES\n${values}\nON CONFLICT (slug) DO NOTHING;\nCOMMIT;\n`;
    return {
      ok: true,
      filename: `verdiq-plants-${all.length}.sql`,
      mime: "application/sql",
      content: sql,
      count: all.length,
    };
  });
