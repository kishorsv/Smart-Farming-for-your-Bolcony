import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { History, Trash2, ScanLine, Calendar, ChevronRight, Leaf } from "lucide-react";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Scan History — Verdiq AI" },
      { name: "description", content: "View your past plant scans and AI analysis reports." },
      { property: "og:title", content: "Scan History — Verdiq AI" },
      { property: "og:description", content: "View your past plant scans and AI analysis reports." },
    ],
  }),
  component: HistoryPage,
});

type HistoryEntry = {
  id: string;
  timestamp: number;
  image: string;
  result: {
    plantName: string;
    scientificName: string;
    healthScore: number;
    diseaseName: string | null;
    severityLevel: string;
  };
};

function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("verdiq_scan_history");
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      setHistory([]);
    }
  }, []);

  const clearHistory = () => {
    if (confirm("Clear all scan history? This cannot be undone.")) {
      localStorage.removeItem("verdiq_scan_history");
      setHistory([]);
    }
  };

  const deleteEntry = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    localStorage.setItem("verdiq_scan_history", JSON.stringify(updated));
    setHistory(updated);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-2">
            <History className="h-3 w-3" />
            Your Scans
          </div>
          <h1
            className="text-3xl font-bold text-foreground"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Scan History
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review your past plant scans and AI diagnoses.
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
            <ScanLine className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
            No scans yet
          </h3>
          <p className="text-sm text-muted-foreground mb-5 max-w-sm mx-auto">
            Start scanning your plants to build a history of diagnoses and care recommendations.
          </p>
          <Link
            to="/scanner"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ScanLine className="h-4 w-4" />
            Scan Your First Plant
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 hover:border-primary/20 transition-colors"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                <img src={entry.result.diseaseName ? entry.image : entry.image} alt={entry.result.plantName} className="h-full w-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="text-sm font-semibold text-foreground truncate" style={{ fontFamily: "var(--font-display)" }}>
                    {entry.result.plantName}
                  </h3>
                  {entry.result.severityLevel !== "none" ? (
                    <span className="inline-flex items-center rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-medium text-destructive">
                      {entry.result.severityLevel}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-emerald/10 px-2 py-0.5 text-[10px] font-medium text-emerald">
                      healthy
                    </span>
                  )}
                </div>
                <p className="text-xs italic text-muted-foreground truncate">{entry.result.scientificName}</p>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(entry.timestamp).toLocaleDateString()}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Leaf className="h-3 w-3" />
                    Health: {entry.result.healthScore}%
                  </span>
                </div>
              </div>
              <button
                onClick={() => deleteEntry(entry.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-muted-foreground hover:text-destructive"
                aria-label="Delete scan"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <Link
                to="/scanner"
                className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
