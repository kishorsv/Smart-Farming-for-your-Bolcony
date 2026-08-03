import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useCallback } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  ScanLine,
  Upload,
  Camera,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Droplets,
  Sun,
  FlaskConical,
  ShieldCheck,
  Sprout,
  Bug,
  Thermometer,
  Leaf,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Save,
} from "lucide-react";
import { analyzePlant, type PlantScanResult } from "@/lib/scanner.functions";
import { saveScan } from "@/lib/scans.functions";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/scanner")({
  head: () => ({
    meta: [
      { title: "AI Plant Scanner — Verdiq AI" },
      { name: "description", content: "Upload a plant photo and get instant AI-powered diagnosis, health score, and care recommendations." },
      { property: "og:title", content: "AI Plant Scanner — Verdiq AI" },
      { property: "og:description", content: "Upload a plant photo and get instant AI-powered diagnosis." },
    ],
  }),
  component: ScannerPage,
});

function ScannerPage() {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<PlantScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyze = useServerFn(analyzePlant);
  const save = useServerFn(saveScan);
  const { user } = useAuth();

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setError("Please upload an image file (JPG, PNG, WEBP).");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Image must be under 5MB.");
        return;
      }

      setError(null);
      setResult(null);
      setSaved(false);

      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        setImage(base64);
        setAnalyzing(true);

        try {
          const res = await analyze({ data: { imageBase64: base64, filename: file.name } });
          if ("error" in res) {
            setError(res.error);
          } else if ("result" in res) {
            setResult(res.result);
            saveToHistory(base64, res.result);
            setSaved(true);
            if (user) {
              try {
                await save({ data: { result: res.result, imageUrl: null } });
              } catch {
                // non-blocking; local history still works
              }
            }
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
        } finally {
          setAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    },
    [analyze]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
    },
    [handleFile]
  );

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setSaved(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
          <ScanLine className="h-3 w-3" />
          AI Plant Scanner
        </div>
        <h1
          className="text-3xl sm:text-4xl font-bold text-foreground mb-2"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Scan Your Plant
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Upload a clear photo of your plant leaf, flower, or whole plant. Our AI will identify the species, assess health, and recommend care.
        </p>
      </div>

      {!image && (
        <div
          className="rounded-2xl border-2 border-dashed border-border bg-card p-8 text-center transition-colors hover:border-primary/30"
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
            <Upload className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
            Drop a photo here
          </h3>
          <p className="text-sm text-muted-foreground mb-4">or click to browse your files</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Upload className="h-4 w-4" />
              Upload Image
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              <Camera className="h-4 w-4" />
              Take Photo
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <p className="mt-4 text-xs text-muted-foreground">Supports JPG, PNG, WEBP. Max 5MB.</p>
        </div>
      )}

      {image && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="relative">
            <img src={image} alt="Scanned plant" className="w-full max-h-[400px] object-cover" />
            {analyzing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                <div className="text-center text-white">
                  <Loader2 className="mx-auto h-10 w-10 animate-spin mb-3" />
                  <p className="text-lg font-medium">Analyzing your plant...</p>
                  <p className="text-sm opacity-80">Detecting species, health, and diseases</p>
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between p-4 border-t border-border">
            <div className="flex items-center gap-2">
              {saved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald/15 px-2.5 py-1 text-xs font-medium text-emerald">
                  <CheckCircle2 className="h-3 w-3" />
                  Saved to history
                </span>
              )}
              {error && (
                <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-1 text-xs font-medium text-destructive">
                  <AlertTriangle className="h-3 w-3" />
                  {error}
                </span>
              )}
            </div>
            <button
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              <RotateCcw className="h-4 w-4" />
              Scan Another
            </button>
          </div>
        </div>
      )}

      {result && !analyzing && <ScanReport result={result} />}
    </div>
  );
}

function ScanReport({ result }: { result: PlantScanResult }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggle = (key: string) => setExpanded((p) => ({ ...p, [key]: !p[key] }));

  const sections = [
    {
      key: "overview",
      icon: Sprout,
      title: "Plant Overview",
      content: (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InfoRow label="Common Name" value={result.plantName} />
          <InfoRow label="Scientific Name" value={result.scientificName} italic />
          <InfoRow label="Health Score" value={`${result.healthScore}%`} />
          <InfoRow label="Condition" value={result.severityLevel === "none" ? "Healthy" : `${result.severityLevel} concern`} />
        </div>
      ),
    },
    {
      key: "diagnosis",
      icon: Bug,
      title: "Diagnosis & Symptoms",
      content: (
        <div className="space-y-3">
          {result.diseaseName ? (
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3">
              <span className="text-sm font-semibold text-destructive">Detected: {result.diseaseName}</span>
            </div>
          ) : (
            <div className="rounded-lg bg-emerald/10 border border-emerald/20 p-3">
              <span className="text-sm font-semibold text-emerald">No diseases detected — plant appears healthy!</span>
            </div>
          )}
          {result.symptoms.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Symptoms Observed</h4>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
                {result.symptoms.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {result.causes.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Likely Causes</h4>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
                {result.causes.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ),
    },
    {
      key: "treatment",
      icon: ShieldCheck,
      title: "Treatment & Prevention",
      content: (
        <div className="space-y-3">
          {result.treatmentRecommendations.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Treatment Recommendations</h4>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
                {result.treatmentRecommendations.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
          {result.preventionMeasures.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Prevention Measures</h4>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-0.5">
                {result.preventionMeasures.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ),
    },
    {
      key: "care",
      icon: Leaf,
      title: "Care Guide",
      content: (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CareCard icon={Droplets} label="Watering" value={result.wateringSchedule} />
          <CareCard icon={Sun} label="Sunlight" value={result.sunlightRequirements} />
          <CareCard icon={FlaskConical} label="Fertilizer" value={result.fertilizerSuggestions} />
          <CareCard icon={Thermometer} label="Environment" value={result.environmentalRecommendations} />
        </div>
      ),
    },
  ];

  return (
    <div className="mt-8 space-y-4">
      <h2
        className="text-2xl font-bold text-foreground"
        style={{ fontFamily: "var(--font-display)" }}
      >
        AI Analysis Report
      </h2>
      {sections.map((section) => (
        <div key={section.key} className="rounded-xl border border-border bg-card overflow-hidden">
          <button
            onClick={() => toggle(section.key)}
            className="flex w-full items-center justify-between p-4 text-left hover:bg-accent/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <section.icon className="h-4 w-4" />
              </div>
              <span className="font-semibold text-foreground">{section.title}</span>
            </div>
            {expanded[section.key] ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
          </button>
          {expanded[section.key] && <div className="px-4 pb-4">{section.content}</div>}
        </div>
      ))}
    </div>
  );
}

function InfoRow({ label, value, italic }: { label: string; value: string; italic?: boolean }) {
  return (
    <div className="rounded-lg bg-muted/50 p-3">
      <div className="text-xs text-muted-foreground mb-0.5">{label}</div>
      <div className={`text-sm font-medium text-foreground ${italic ? "italic" : ""}`}>{value}</div>
    </div>
  );
}

function CareCard({ icon: Icon, label, value }: { icon: typeof Droplets; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-xs text-muted-foreground mb-0.5">{label}</div>
        <div className="text-sm text-foreground">{value}</div>
      </div>
    </div>
  );
}

function saveToHistory(image: string, result: PlantScanResult) {
  try {
    const existing = JSON.parse(localStorage.getItem("verdiq_scan_history") || "[]");
    const entry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      image,
      result,
    };
    existing.unshift(entry);
    localStorage.setItem("verdiq_scan_history", JSON.stringify(existing.slice(0, 50)));
  } catch {
    // ignore
  }
}
