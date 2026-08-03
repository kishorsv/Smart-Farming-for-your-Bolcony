import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, XCircle, Loader2, Sparkles, Database, Zap, Leaf, Download, Rocket, Square, AlertTriangle, RotateCw, Trash2 } from "lucide-react";
import {
  testAiConnection,
  generatePlantsWithAi,
  getPlantCategories,
  getPlantsCount,
  exportPlants,
  INDIAN_PLANT_CATEGORIES,
} from "@/lib/admin.functions";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Verdiq AI" },
      { name: "description", content: "Verify AI, grow the plant database, and export in MongoDB/SQL/CSV." },
    ],
  }),
  component: SettingsPage,
});

type TestResult =
  | { ok: true; model: string; reply: string }
  | { ok: false; error: string; status?: number }
  | null;

type FillResult =
  | { ok: true; inserted: number; skipped: number; plants: { slug: string; scientific_name: string; category: string | null }[] }
  | { ok: false; error: string }
  | null;

const TARGET = 10000;
const BATCH_SIZE = 25;
const BATCH_DELAY_MS = 3000;
const MAX_RETRIES = 3;
const RETRY_BASE_MS = 1500;

type FailedBatch = {
  id: string;
  timestamp: string;
  category: string;
  subcategory: string;
  count: number;
  error: string;
  attempts: number;
};

function SettingsPage() {
  const { user, loading } = useAuth();
  const testFn = useServerFn(testAiConnection);
  const fillFn = useServerFn(generatePlantsWithAi);
  const countFn = useServerFn(getPlantsCount);
  const catFn = useServerFn(getPlantCategories);
  const exportFn = useServerFn(exportPlants);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<TestResult>(null);

  const [categories, setCategories] = useState<Record<string, string[]>>(INDIAN_PLANT_CATEGORIES);
  const [category, setCategory] = useState<string>("Trees");
  const [subcategory, setSubcategory] = useState<string>("Timber Trees");
  const [count, setCount] = useState(BATCH_SIZE);
  const [filling, setFilling] = useState(false);
  const [fillResult, setFillResult] = useState<FillResult>(null);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>([]);

  // Background job
  const [bgRunning, setBgRunning] = useState(false);
  const bgRunningRef = useRef(false);
  const [bgStats, setBgStats] = useState({ batches: 0, inserted: 0, errors: 0, currentCat: "", currentSub: "" });
  const [startCount, setStartCount] = useState<number | null>(null);

  // Export
  const [exporting, setExporting] = useState<null | "mongo" | "sql" | "csv">(null);
  const [exportError, setExportError] = useState<string | null>(null);

  // Failed batches
  const [failedBatches, setFailedBatches] = useState<FailedBatch[]>([]);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [retryingAll, setRetryingAll] = useState(false);

  const subOptions = useMemo(() => categories[category] ?? [], [categories, category]);

  useEffect(() => {
    catFn().then((c) => c && setCategories(c)).catch(() => {});
    countFn().then((r) => setTotalCount((r as { count: number }).count)).catch(() => {});
  }, []);

  useEffect(() => {
    if (subOptions.length && !subOptions.includes(subcategory)) setSubcategory(subOptions[0]);
  }, [subOptions]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-foreground">Sign in required</h1>
        <p className="mt-2 text-sm text-muted-foreground">Settings are only available to signed-in users.</p>
        <Link to="/auth" className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Go to sign in
        </Link>
      </div>
    );
  }

  const runTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testFn();
      setTestResult(res);
    } catch (e) {
      setTestResult({ ok: false, error: e instanceof Error ? e.message : "Failed" });
    } finally {
      setTesting(false);
    }
  };

  // runBatch with automatic retry + exponential backoff.
  // On terminal failure, records a FailedBatch entry for later review/re-run.
  const runBatch = async (
    cat: string,
    sub: string,
    n: number,
    opts: { record?: boolean } = { record: true },
  ) => {
    setFilling(true);
    setFillResult(null);
    let lastError = "Failed";
    let attempts = 0;
    try {
      for (let i = 0; i < MAX_RETRIES; i++) {
        attempts = i + 1;
        try {
          const res = await fillFn({ data: { count: n, category: cat, subcategory: sub } });
          const stamp = new Date().toLocaleTimeString();
          if (res.ok) {
            setFillResult(res);
            const suffix = i > 0 ? ` (attempt ${attempts})` : "";
            setLog((l) => [`[${stamp}] ${cat} → ${sub}: +${res.inserted} (skipped ${res.skipped})${suffix}`, ...l].slice(0, 100));
            const c = await countFn();
            setTotalCount((c as { count: number }).count);
            return res;
          }
          lastError = res.error;
          setLog((l) => [`[${stamp}] ⚠️ ${cat} → ${sub}: ${res.error} — attempt ${attempts}/${MAX_RETRIES}`, ...l].slice(0, 100));
        } catch (e) {
          lastError = e instanceof Error ? e.message : "Failed";
          const stamp = new Date().toLocaleTimeString();
          setLog((l) => [`[${stamp}] ⚠️ ${cat} → ${sub}: ${lastError} — attempt ${attempts}/${MAX_RETRIES}`, ...l].slice(0, 100));
        }
        if (i < MAX_RETRIES - 1) {
          await new Promise((r) => setTimeout(r, RETRY_BASE_MS * 2 ** i));
        }
      }
      // Terminal failure
      const err = { ok: false as const, error: lastError };
      setFillResult(err);
      const stamp = new Date().toLocaleTimeString();
      setLog((l) => [`[${stamp}] ❌ ${cat} → ${sub}: ${lastError} (after ${attempts} attempts)`, ...l].slice(0, 100));
      if (opts.record !== false) {
        setFailedBatches((f) => [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            timestamp: new Date().toISOString(),
            category: cat,
            subcategory: sub,
            count: n,
            error: lastError,
            attempts,
          },
          ...f,
        ].slice(0, 200));
      }
      return err;
    } finally {
      setFilling(false);
    }
  };

  const retryFailed = async (fb: FailedBatch) => {
    setRetryingId(fb.id);
    try {
      const res = await runBatch(fb.category, fb.subcategory, fb.count, { record: false });
      if (res.ok) {
        setFailedBatches((list) => list.filter((x) => x.id !== fb.id));
      } else {
        setFailedBatches((list) =>
          list.map((x) => (x.id === fb.id ? { ...x, error: res.error, attempts: x.attempts + MAX_RETRIES, timestamp: new Date().toISOString() } : x)),
        );
      }
    } finally {
      setRetryingId(null);
    }
  };

  const retryAllFailed = async () => {
    setRetryingAll(true);
    try {
      const snapshot = [...failedBatches];
      for (const fb of snapshot) {
        await retryFailed(fb);
        await new Promise((r) => setTimeout(r, 800));
      }
    } finally {
      setRetryingAll(false);
    }
  };


  const startBackgroundJob = async () => {
    if (bgRunningRef.current) return;
    bgRunningRef.current = true;
    setBgRunning(true);
    setBgStats({ batches: 0, inserted: 0, errors: 0, currentCat: "", currentSub: "" });
    const initial = ((await countFn()) as { count: number }).count;
    setStartCount(initial);
    setTotalCount(initial);

    const cats = Object.keys(categories);
    let cIdx = Math.max(0, cats.indexOf(category));
    let sIdx = 0;

    while (bgRunningRef.current) {
      const cur = ((await countFn()) as { count: number }).count;
      setTotalCount(cur);
      if (cur >= TARGET) {
        setLog((l) => [`[${new Date().toLocaleTimeString()}] 🎉 Reached target ${TARGET}. Stopping.`, ...l].slice(0, 100));
        break;
      }
      const cat = cats[cIdx % cats.length];
      const subs = categories[cat] ?? [];
      if (subs.length === 0) { cIdx++; sIdx = 0; continue; }
      const sub = subs[sIdx % subs.length];
      setBgStats((s) => ({ ...s, currentCat: cat, currentSub: sub }));

      const res = await runBatch(cat, sub, BATCH_SIZE);
      setBgStats((s) => ({
        batches: s.batches + 1,
        inserted: s.inserted + (res.ok ? res.inserted : 0),
        errors: s.errors + (res.ok ? 0 : 1),
        currentCat: cat,
        currentSub: sub,
      }));

      sIdx++;
      if (sIdx >= subs.length) { sIdx = 0; cIdx++; }

      if (!bgRunningRef.current) break;
      await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
    }
    bgRunningRef.current = false;
    setBgRunning(false);
  };

  const stopBackgroundJob = () => {
    bgRunningRef.current = false;
    setBgRunning(false);
  };

  const doExport = async (format: "mongo" | "sql" | "csv") => {
    setExporting(format);
    setExportError(null);
    try {
      const res = await exportFn({ data: { format } });
      if (!res.ok) {
        setExportError(res.error);
        return;
      }
      const blob = new Blob([res.content], { type: res.mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setExportError(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(null);
    }
  };

  const pct = totalCount != null ? Math.min(100, (totalCount / TARGET) * 100) : 0;
  const remaining = totalCount != null ? Math.max(0, TARGET - totalCount) : TARGET;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
            Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Verify AI, grow and export the Indian plant database.</p>
        </div>
        <div className="rounded-xl border border-border bg-card px-4 py-2 text-sm">
          <span className="text-muted-foreground">Plants in DB:</span>{" "}
          <span className="font-semibold text-foreground">{totalCount ?? "…"}</span>
          <span className="ml-2 text-xs text-muted-foreground">/ {TARGET.toLocaleString()}</span>
        </div>
      </header>

      {/* AI Connection */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2"><Zap className="h-5 w-5 text-primary" /></div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">ChatGPT / GPT-5 access</h2>
              <p className="text-sm text-muted-foreground">Test the connection to the AI gateway used by the assistant.</p>
            </div>
          </div>
          <button
            onClick={runTest}
            disabled={testing}
            className="shrink-0 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Test connection
          </button>
        </div>

        {testResult && (
          <div className={`rounded-lg border p-4 text-sm ${testResult.ok ? "border-emerald-500/30 bg-emerald-500/5" : "border-destructive/30 bg-destructive/5"}`}>
            {testResult.ok ? (
              <div>
                <div className="flex items-center gap-2 font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Connected
                </div>
                <div className="mt-2 text-xs text-muted-foreground">Model: <code className="font-mono">{testResult.model}</code></div>
                <div className="mt-2 text-foreground">{testResult.reply}</div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 font-medium text-destructive">
                  <XCircle className="h-4 w-4" /> Failed {testResult.status ? `(${testResult.status})` : ""}
                </div>
                <div className="mt-2 break-words text-muted-foreground">{testResult.error}</div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Background Job to 10k */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="rounded-lg bg-amber-500/10 p-2"><Rocket className="h-5 w-5 text-amber-600 dark:text-amber-400" /></div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-foreground">Background job — grow to {TARGET.toLocaleString()}+</h2>
            <p className="text-sm text-muted-foreground">
              Cycles through every category and subcategory, generating {BATCH_SIZE} plants per batch every {BATCH_DELAY_MS / 1000}s
              until the database has {TARGET.toLocaleString()}+ records. Keep this tab open while it runs.
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>{totalCount?.toLocaleString() ?? "—"} / {TARGET.toLocaleString()} plants</span>
            <span>{pct.toFixed(1)}% · {remaining.toLocaleString()} remaining</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4 text-sm mb-4">
          <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
            <div className="text-xs text-muted-foreground">Status</div>
            <div className="font-semibold text-foreground">{bgRunning ? "Running…" : "Idle"}</div>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
            <div className="text-xs text-muted-foreground">Batches</div>
            <div className="font-semibold text-foreground">{bgStats.batches}</div>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
            <div className="text-xs text-muted-foreground">Inserted (session)</div>
            <div className="font-semibold text-emerald-600 dark:text-emerald-400">+{bgStats.inserted}</div>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-3 py-2">
            <div className="text-xs text-muted-foreground">Errors</div>
            <div className="font-semibold text-destructive">{bgStats.errors}</div>
          </div>
        </div>

        {bgRunning && (bgStats.currentCat || bgStats.currentSub) && (
          <div className="mb-4 text-xs text-muted-foreground">
            Now generating: <b className="text-foreground">{bgStats.currentCat}</b> → <b className="text-foreground">{bgStats.currentSub}</b>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {!bgRunning ? (
            <button
              onClick={startBackgroundJob}
              disabled={filling}
              className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
            >
              <Rocket className="h-4 w-4" />
              Start background job to {TARGET.toLocaleString()}
            </button>
          ) : (
            <button
              onClick={stopBackgroundJob}
              className="inline-flex items-center gap-2 rounded-md border border-destructive px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
            >
              <Square className="h-4 w-4" /> Stop background job
            </button>
          )}
        </div>
      </section>

      {/* Failed batches */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-destructive/10 p-2"><AlertTriangle className="h-5 w-5 text-destructive" /></div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Failed batches{" "}
                <span className="ml-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive align-middle">
                  {failedBatches.length}
                </span>
              </h2>
              <p className="text-sm text-muted-foreground">
                Each batch auto-retries up to {MAX_RETRIES}× with exponential backoff. Terminal failures land here so you can review the reason and re-run.
              </p>
            </div>
          </div>
          {failedBatches.length > 0 && (
            <div className="flex gap-2 shrink-0">
              <button
                onClick={retryAllFailed}
                disabled={retryingAll || retryingId !== null || filling}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {retryingAll ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCw className="h-3 w-3" />}
                Retry all
              </button>
              <button
                onClick={() => setFailedBatches([])}
                disabled={retryingAll || retryingId !== null}
                className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
              >
                <Trash2 className="h-3 w-3" /> Clear
              </button>
            </div>
          )}
        </div>

        {failedBatches.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No failed batches. Errors will appear here with the reason and a retry button.
          </div>
        ) : (
          <div className="max-h-96 overflow-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Time</th>
                  <th className="px-3 py-2 font-medium">Category → Subcategory</th>
                  <th className="px-3 py-2 font-medium">Count</th>
                  <th className="px-3 py-2 font-medium">Attempts</th>
                  <th className="px-3 py-2 font-medium">Reason</th>
                  <th className="px-3 py-2 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {failedBatches.map((fb) => (
                  <tr key={fb.id} className="align-top">
                    <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                      {new Date(fb.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-3 py-2 text-foreground">
                      <span className="font-medium">{fb.category}</span>
                      <span className="text-muted-foreground"> → </span>
                      {fb.subcategory}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{fb.count}</td>
                    <td className="px-3 py-2 text-muted-foreground">{fb.attempts}</td>
                    <td className="px-3 py-2 text-destructive break-words max-w-xs">{fb.error}</td>
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => retryFailed(fb)}
                          disabled={retryingId !== null || retryingAll || filling}
                          className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                        >
                          {retryingId === fb.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCw className="h-3 w-3" />}
                          Retry
                        </button>
                        <button
                          onClick={() => setFailedBatches((list) => list.filter((x) => x.id !== fb.id))}
                          disabled={retryingId !== null || retryingAll}
                          className="rounded-md border border-border p-1 text-muted-foreground hover:bg-muted disabled:opacity-50"
                          aria-label="Dismiss"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>



      {/* Export */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="rounded-lg bg-sky-500/10 p-2"><Download className="h-5 w-5 text-sky-600 dark:text-sky-400" /></div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Export plant database</h2>
            <p className="text-sm text-muted-foreground">
              Download all {totalCount?.toLocaleString() ?? "…"} plant records — includes image and thumbnail URLs.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <button
            onClick={() => doExport("mongo")}
            disabled={exporting !== null}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-3 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            {exporting === "mongo" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            MongoDB JSON
          </button>
          <button
            onClick={() => doExport("sql")}
            disabled={exporting !== null}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-3 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            {exporting === "sql" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            SQL (Postgres)
          </button>
          <button
            onClick={() => doExport("csv")}
            disabled={exporting !== null}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-3 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            {exporting === "csv" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            CSV
          </button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          MongoDB: <code>mongoimport --jsonArray --db verdiq --collection plants --file &lt;file&gt;</code> ·
          SQL: <code>psql &lt; &lt;file&gt;</code> · CSV opens in Excel/Sheets.
        </p>
        {exportError && (
          <div className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {exportError}
          </div>
        )}
      </section>

      {/* Manual batch fill */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="rounded-lg bg-emerald-500/10 p-2"><Database className="h-5 w-5 text-emerald-600 dark:text-emerald-400" /></div>
          <div>
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Leaf className="h-4 w-4 text-emerald-600" /> Manual batch fill
            </h2>
            <p className="text-sm text-muted-foreground">Generate a single batch for a specific category/subcategory.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {Object.keys(categories).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Subcategory</label>
            <select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {subOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Plants per batch (1–25)</label>
            <input
              type="number"
              min={1}
              max={25}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="mt-4">
          <button
            onClick={() => runBatch(category, subcategory, count)}
            disabled={filling || bgRunning}
            className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {filling ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {filling ? "Generating…" : "Generate batch"}
          </button>
        </div>

        {fillResult && (
          <div className={`mt-4 rounded-lg border p-4 text-sm ${fillResult.ok ? "border-emerald-500/30 bg-emerald-500/5" : "border-destructive/30 bg-destructive/5"}`}>
            {fillResult.ok ? (
              <div>
                <div className="flex items-center gap-2 font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Inserted {fillResult.inserted} plants
                  {fillResult.skipped > 0 && <span className="text-muted-foreground">({fillResult.skipped} duplicates skipped)</span>}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 font-medium text-destructive">
                  <XCircle className="h-4 w-4" /> Failed
                </div>
                <div className="mt-2 break-words text-muted-foreground">{fillResult.error}</div>
              </div>
            )}
          </div>
        )}

        {log.length > 0 && (
          <div className="mt-4 max-h-56 overflow-auto rounded-lg border border-border bg-muted/30 p-3 font-mono text-[11px] text-muted-foreground">
            {log.map((l, i) => <div key={i}>{l}</div>)}
          </div>
        )}
      </section>
    </div>
  );
}
