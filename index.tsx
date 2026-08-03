import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Leaf,
  ScanLine,
  BookOpen,
  MessageSquare,
  Activity,
  Droplets,
  Sun,
  ShieldCheck,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import heroPlant from "../assets/hero-plant.jpg";
import scannerHero from "../assets/scanner-hero.jpg";
import encyclopediaHero from "../assets/encyclopedia-hero.jpg";
import assistantHero from "../assets/assistant-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Verdiq AI — Smart Farming for Your Balcony" },
      { name: "description", content: "AI-powered plant identification, health scanning, and smart gardening assistant." },
      { property: "og:title", content: "Verdiq AI — Smart Farming for Your Balcony" },
      { property: "og:description", content: "Identify plants, diagnose diseases, and grow healthier gardens with AI." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="flex flex-col">
      {/* Hero Bento Grid */}
      <section className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 auto-rows-[180px] md:auto-rows-[220px]">
          {/* Main Hero Card */}
          <div className="md:col-span-7 md:row-span-2 relative overflow-hidden rounded-3xl bg-forest text-primary-foreground p-8 sm:p-10 flex flex-col justify-end">
            <img
              src={heroPlant}
              alt="Healthy plant on balcony"
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur-sm mb-4">
                <Sparkles className="h-3 w-3" />
                AI-Powered Plant Care
              </div>
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-3"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Smart Farming<br />for Your Balcony
              </h1>
              <p className="text-primary-foreground/80 max-w-md text-base sm:text-lg mb-5">
                Identify any plant, diagnose diseases, and get personalized care recommendations — all powered by AI.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/scanner"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald px-4 py-2.5 text-sm font-semibold text-forest shadow-lg shadow-emerald/20 transition-transform hover:scale-105"
                >
                  <ScanLine className="h-4 w-4" />
                  Scan Your Plant
                </Link>
                <Link
                  to="/encyclopedia"
                  className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                >
                  <BookOpen className="h-4 w-4" />
                  Explore Plants
                </Link>
              </div>
            </div>
          </div>

          {/* AI Scanner Card */}
          <Link
            to="/scanner"
            className="md:col-span-5 md:row-span-1 relative overflow-hidden rounded-2xl bg-card border border-border group hover:border-primary/30 transition-colors"
          >
            <img
              src={scannerHero}
              alt="AI Plant Scanner"
              className="absolute inset-0 h-full w-full object-cover opacity-20 group-hover:opacity-30 transition-opacity"
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ScanLine className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
                  AI Plant Scanner
                </h3>
                <p className="text-sm text-muted-foreground">Snap a photo and get instant diagnosis</p>
              </div>
            </div>
          </Link>

          {/* Encyclopedia Card */}
          <Link
            to="/encyclopedia"
            className="md:col-span-3 md:row-span-1 relative overflow-hidden rounded-2xl bg-card border border-border group hover:border-primary/30 transition-colors"
          >
            <img
              src={encyclopediaHero}
              alt="Plant Encyclopedia"
              className="absolute inset-0 h-full w-full object-cover opacity-15 group-hover:opacity-25 transition-opacity"
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
                  Encyclopedia
                </h3>
                <p className="text-xs text-muted-foreground">1,000+ plant species</p>
              </div>
            </div>
          </Link>

          {/* AI Assistant Card */}
          <Link
            to="/assistant"
            className="md:col-span-2 md:row-span-1 relative overflow-hidden rounded-2xl bg-card border border-border group hover:border-primary/30 transition-colors"
          >
            <img
              src={assistantHero}
              alt="AI Assistant"
              className="absolute inset-0 h-full w-full object-cover opacity-15 group-hover:opacity-25 transition-opacity"
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
                  Ask AI
                </h3>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2
            className="text-2xl sm:text-3xl font-bold text-foreground mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Everything Your Plants Need
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From identification to disease diagnosis, Verdiq AI gives you the tools to grow thriving gardens.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </section>

      {/* Stats Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 rounded-2xl bg-forest p-6 sm:p-8 text-primary-foreground">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-emerald" style={{ fontFamily: "var(--font-display)" }}>
                {s.value}
              </div>
              <div className="text-xs sm:text-sm text-primary-foreground/70 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-leaf to-moss p-8 sm:p-12 text-primary-foreground">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h2
                className="text-2xl sm:text-3xl font-bold mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Ready to Scan Your First Plant?
              </h2>
              <p className="text-primary-foreground/80 max-w-md">
                Upload a photo and let our AI identify the species, check its health, and recommend care.
              </p>
            </div>
            <Link
              to="/scanner"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-forest shadow-lg transition-transform hover:scale-105 shrink-0"
            >
              <ScanLine className="h-4 w-4" />
              Start Scanning
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: typeof Leaf; title: string; description: string }) {
  return (
    <div className="group rounded-xl bg-card border border-border p-5 hover:border-primary/20 transition-colors">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
        {title}
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}

const features = [
  {
    icon: ScanLine,
    title: "Instant Identification",
    description: "Upload any plant photo and get species identification with 95%+ accuracy in seconds.",
  },
  {
    icon: Activity,
    title: "Health Diagnosis",
    description: "Detect diseases, pests, nutrient deficiencies, and stress factors automatically.",
  },
  {
    icon: Droplets,
    title: "Smart Care Plans",
    description: "Receive personalized watering schedules, fertilizer tips, and sunlight guidance.",
  },
  {
    icon: ShieldCheck,
    title: "Prevention Alerts",
    description: "Get proactive warnings about seasonal risks and preventive treatment recommendations.",
  },
];

const stats = [
  { value: "1,000+", label: "Plant Species" },
  { value: "50+", label: "Diseases Detected" },
  { value: "95%", label: "ID Accuracy" },
  { value: "10K+", label: "Scans Completed" },
];
