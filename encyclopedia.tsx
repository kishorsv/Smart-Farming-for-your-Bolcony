import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Search, BookOpen, Leaf, Droplets, Sun, Thermometer, ChevronRight, X } from "lucide-react";
import { plantDatabase, searchPlants, categories, type PlantRecord } from "@/lib/plants.data";

export const Route = createFileRoute("/encyclopedia")({
  head: () => ({
    meta: [
      { title: "Plant Encyclopedia — Verdiq AI" },
      { name: "description", content: "Explore our comprehensive plant database with 1,000+ species, care guides, and medicinal uses." },
      { property: "og:title", content: "Plant Encyclopedia — Verdiq AI" },
      { property: "og:description", content: "Explore our comprehensive plant database with 1,000+ species." },
    ],
  }),
  component: EncyclopediaPage,
});

function EncyclopediaPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPlant, setSelectedPlant] = useState<PlantRecord | null>(null);

  const results = useMemo(() => {
    let plants = searchPlants(query);
    if (selectedCategory) {
      plants = plants.filter((p) => p.category === selectedCategory);
    }
    return plants;
  }, [query, selectedCategory]);

  if (selectedPlant) {
    return <PlantDetail plant={selectedPlant} onBack={() => setSelectedPlant(null)} />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
          <BookOpen className="h-3 w-3" />
          Global Plant Knowledge
        </div>
        <h1
          className="text-3xl sm:text-4xl font-bold text-foreground mb-2"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Plant Encyclopedia
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Discover detailed information on herbs, fruits, vegetables, ornamentals, and medicinal plants from around the world.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="mb-6 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, category, family, or local name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === null
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-muted-foreground">
        Showing {results.length} plant{results.length !== 1 ? "s" : ""}
      </div>

      {/* Plant Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {results.map((plant) => (
          <button
            key={plant.id}
            onClick={() => setSelectedPlant(plant)}
            className="group text-left rounded-xl border border-border bg-card overflow-hidden hover:border-primary/20 transition-all hover:shadow-sm"
          >
            <div className="relative h-44 overflow-hidden">
              <img
                src={plant.image_url}
                alt={plant.common_name}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute top-2 left-2">
                <span className="rounded-full bg-black/50 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {plant.category}
                </span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="text-base font-semibold text-foreground mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
                {plant.common_name}
              </h3>
              <p className="text-xs italic text-muted-foreground mb-2">{plant.scientific_name}</p>
              <p className="text-xs text-muted-foreground line-clamp-2">{plant.description}</p>
              <div className="mt-3 flex items-center gap-2 text-xs text-primary font-medium">
                View Details <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          </button>
        ))}
      </div>

      {results.length === 0 && (
        <div className="text-center py-16">
          <Search className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
          <h3 className="text-lg font-semibold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
            No plants found
          </h3>
          <p className="text-sm text-muted-foreground">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}

function PlantDetail({ plant, onBack }: { plant: PlantRecord; onBack: () => void }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronRight className="h-4 w-4 rotate-180" />
        Back to Encyclopedia
      </button>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="relative h-64 sm:h-80">
          <img src={plant.image_url} alt={plant.common_name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm mb-2">
              {plant.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              {plant.common_name}
            </h1>
            <p className="text-sm italic text-white/80">{plant.scientific_name}</p>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Names */}
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Names
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {plant.english_name && <NameCard label="English" value={plant.english_name} />}
              {plant.kannada_name && <NameCard label="Kannada" value={plant.kannada_name} />}
              {plant.hindi_name && <NameCard label="Hindi" value={plant.hindi_name} />}
              {plant.tamil_name && <NameCard label="Tamil" value={plant.tamil_name} />}
              {plant.telugu_name && <NameCard label="Telugu" value={plant.telugu_name} />}
              {plant.malayalam_name && <NameCard label="Malayalam" value={plant.malayalam_name} />}
            </div>
          </section>

          {/* Description */}
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
              About
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{plant.description}</p>
          </section>

          {/* Quick Facts */}
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Quick Facts
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <FactCard icon={Leaf} label="Origin" value={plant.origin_country} />
              <FactCard icon={Thermometer} label="Climate" value={plant.climate} />
              <FactCard icon={Droplets} label="Water" value={plant.water} />
              <FactCard icon={Sun} label="Sunlight" value={plant.sunlight} />
              <FactCard icon={Leaf} label="Growth" value={plant.growth_rate} />
              <FactCard icon={Thermometer} label="Height" value={plant.avg_height} />
              <FactCard icon={Droplets} label="Soil" value={plant.soil} />
              <FactCard icon={Sun} label="Lifespan" value={plant.lifespan} />
            </div>
          </section>

          {/* Benefits */}
          {plant.benefits.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
                Benefits
              </h2>
              <div className="flex flex-wrap gap-2">
                {plant.benefits.map((b) => (
                  <span key={b} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {b}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Medicinal Uses */}
          {plant.medicinal_uses.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
                Medicinal Uses
              </h2>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                {plant.medicinal_uses.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Care Guide */}
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
              Care Guide
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{plant.care_guide}</p>
            <div className="mt-3 rounded-lg bg-muted/50 p-3 text-sm text-foreground">
              <span className="font-semibold">Fertilizer: </span>
              {plant.fertilizer}
            </div>
          </section>

          {/* Propagation */}
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
              Propagation
            </h2>
            <p className="text-sm text-muted-foreground">{plant.propagation}</p>
          </section>

          {/* Diseases & Pests */}
          {(plant.diseases.length > 0 || plant.pests.length > 0) && (
            <section>
              <h2 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
                Common Problems
              </h2>
              {plant.diseases.length > 0 && (
                <div className="mb-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Diseases</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {plant.diseases.map((d) => (
                      <span key={d} className="rounded-full bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {plant.pests.length > 0 && (
                <div>
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pests</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {plant.pests.map((p) => (
                      <span key={p} className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-600">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Prevention & Treatment */}
          {(plant.prevention_methods.length > 0 || plant.treatment_methods.length > 0) && (
            <section>
              <h2 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
                Prevention & Treatment
              </h2>
              {plant.prevention_methods.length > 0 && (
                <div className="mb-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Prevention</span>
                  <ul className="list-disc list-inside text-sm text-muted-foreground mt-1">
                    {plant.prevention_methods.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {plant.treatment_methods.length > 0 && (
                <div>
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Treatment</span>
                  <ul className="list-disc list-inside text-sm text-muted-foreground mt-1">
                    {plant.treatment_methods.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Tags */}
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
              Tags
            </h2>
            <div className="flex flex-wrap gap-2">
              {plant.tags.map((t) => (
                <span key={t} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                  {t}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function NameCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/50 p-3">
      <div className="text-xs text-muted-foreground mb-0.5">{label}</div>
      <div className="text-sm font-medium text-foreground">{value}</div>
    </div>
  );
}

function FactCard({ icon: Icon, label, value }: { icon: typeof Leaf; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/50 p-3">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="h-3.5 w-3.5 text-primary" />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="text-xs font-medium text-foreground line-clamp-2">{value}</div>
    </div>
  );
}
