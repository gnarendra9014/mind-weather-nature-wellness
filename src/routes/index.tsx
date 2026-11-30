import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Moon, ShieldCheck, Sun } from "lucide-react";
import heroMountain from "@/assets/hero-mountain-morning.jpg";
import sproutPhoto from "@/assets/dashboard-botanical-sprout.jpg";
import lakePhoto from "@/assets/baseline-alpine-lake.jpg";
import morningRitualPhoto from "@/assets/prevention-morning-ritual.jpg";
import readingPhoto from "@/assets/recovery-reading.jpg";
import { MindWeatherLogo } from "@/components/brand/MindWeatherLogo";
import { WellnessDisclaimer } from "@/components/shared/DemoModeBanner";
import { useAppContext } from "@/context/AppContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mind Weather — Know Your Stress Patterns Before They Affect You" },
      {
        name: "description",
        content:
          "Mind Weather learns your personal patterns, forecasts potential increases in stress over the next 1–3 days, and helps you prepare ahead.",
      },
      { property: "og:title", content: "Mind Weather — Know Your Stress Patterns Before They Affect You" },
      {
        property: "og:description",
        content:
          "Mind Weather learns your personal patterns, forecasts potential increases in stress over the next 1–3 days, and helps you prepare ahead.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Learn your personal baseline",
    body: "Combine brief daily check-ins for sleep, mood, activity, and optional HRV so Mind Weather understands what balance looks like for you.",
  },
  {
    step: "02",
    title: "Forecast 1–3 days ahead",
    body: "Spot subtle shifts in recovery, routine, and upcoming workload that can signal rising stress before you feel overwhelmed.",
  },
  {
    step: "03",
    title: "Act early and refine",
    body: "Receive grounded, practical prevention adjustments and record actual outcomes so recommendations adapt to what truly helps you.",
  },
];

const FEATURE_SHOWCASE = [
  {
    title: "1–3 Day Stress Forecasting",
    body: "Clear daily outlooks highlight low, moderate, or elevated risk alongside the exact contributing signals behind each forecast.",
    image: sproutPhoto,
    alt: "Sunlit green botanical sprout in warm morning light",
  },
  {
    title: "Adaptive Personal Baseline",
    body: "Compare recent sleep, HRV, mood, activity, and workload against your own historical norm rather than generic population averages.",
    image: lakePhoto,
    alt: "Still alpine lake surrounded by evergreens at dawn",
  },
  {
    title: "Practical Prevention Plans",
    body: "Turn upcoming signals into realistic steps—from protecting a 15-minute afternoon pause to anchoring your evening wind-down.",
    image: morningRitualPhoto,
    alt: "Warm tea, open linen journal, and soft blanket on sunlit wood",
  },
  {
    title: "Transparent Outcomes & History",
    body: "Review past forecasts side by side with your actual reported stress so you can see which habits protect your steadiness.",
    image: readingPhoto,
    alt: "Calm reading corner bathed in warm afternoon sunlight",
  },
];

const BENEFITS = [
  "Shift from reacting to burnout toward calm, proactive preparation.",
  "Clearly distinguishes measured readings from estimated or missing signals.",
  "Built for human agency: inspect every contributing factor behind a forecast.",
  "Designed to grow more personalized as your own data history matures.",
];

function Index() {
  const { theme, toggleTheme } = useAppContext();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:flex sm:justify-between sm:px-8">
          <Link to="/" className="min-w-0">
            <MindWeatherLogo />
          </Link>
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#how-it-works" className="transition-colors hover:text-foreground">How It Works</a>
            <a href="#features" className="transition-colors hover:text-foreground">Features</a>
            <a href="#benefits" className="transition-colors hover:text-foreground">Why Mind Weather</a>
            <Link to="/dashboard" className="transition-colors hover:text-foreground">Demo Workspace</Link>
          </nav>
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              className="grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
            >
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <Link
              to="/login"
              className="hidden rounded-full px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Immersive Editorial Lifestyle Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <img
          src={heroMountain}
          alt="Woman resting peacefully on a sunlit misty mountain ridge at sunrise"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="hero-blend-left absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32 lg:py-36">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">
              Understand your patterns. Anticipate stress. Prepare ahead.
            </p>
            <h1 className="font-editorial mt-5 text-5xl leading-[1.06] text-foreground sm:text-6xl lg:text-[4.25rem]">
              Know your stress patterns before they affect you.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-foreground/80 sm:text-lg">
              Mind Weather learns your personal patterns, forecasts potential increases in stress, and helps you prepare
              before they happen.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Start Your Journey
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center rounded-full border border-border bg-card/90 px-6 py-3.5 text-sm font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-card"
              >
                Explore Demo Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Predictive Stress Prevention Overview */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <h2 className="font-editorial text-3xl text-foreground sm:text-4xl">
            Predictive stress prevention, grounded in your own rhythms.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Most stress tools wait until you already feel drained. Mind Weather focuses on the days leading up to
            strain—surfacing shifts in sleep, recovery, mood, and schedule density early enough to act calmly.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="border-t border-border pt-6">
              <span className="font-editorial text-2xl text-primary">{item.step}</span>
              <h3 className="mt-3 text-lg font-semibold text-foreground">{item.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Photography Feature Grid */}
      <section id="features" className="border-y border-border/60 bg-secondary/45 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-3xl text-foreground sm:text-4xl">
              Designed for clarity, never noise.
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Every view connects your physiological and daily patterns directly to practical preparation.
            </p>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-2">
            {FEATURE_SHOWCASE.map((feature) => (
              <article key={feature.title} className="card-editorial overflow-hidden">
                <div className="h-56 w-full overflow-hidden">
                  <img src={feature.image} alt={feature.alt} className="h-full w-full object-cover" />
                </div>
                <div className="p-6 sm:p-7">
                  <h3 className="font-editorial text-2xl text-foreground">{feature.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits & Responsible AI Principles */}
      <section id="benefits" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-editorial text-3xl text-foreground sm:text-4xl">
              Honest forecasting that respects your judgement.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Stress is deeply personal and complex. Mind Weather does not claim medical certainty or guaranteed
              accuracy—instead, it organizes your signals clearly so you can decide how to pace your week.
            </p>
            <ul className="mt-7 space-y-3.5">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm text-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card-editorial p-7 sm:p-9">
            <div className="flex items-center gap-2.5 text-primary">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="text-base font-semibold text-foreground">Responsible Wellness Forecasting</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              When a measurement such as overnight HRV or calendar density is unavailable, Mind Weather tells you
              plainly rather than inventing figures. Every forecast explanation traces back to your logged routines and
              historical outcomes.
            </p>
            <div className="mt-6 border-t border-border pt-5">
              <WellnessDisclaimer />
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <div className="rounded-3xl bg-forest px-7 py-14 text-forest-foreground sm:px-14 sm:py-16">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-3xl sm:text-4xl">
              Begin building your personal baseline today.
            </h2>
            <p className="mt-3.5 text-sm leading-relaxed text-forest-foreground/80 sm:text-base">
              Set up your daily rhythm in under two minutes and explore how 1–3 day stress forecasting fits your week.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-medium text-foreground transition-opacity hover:opacity-90"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center rounded-full border border-forest-foreground/30 px-6 py-3 text-sm font-medium text-forest-foreground transition-colors hover:bg-forest-foreground/10"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/70 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <MindWeatherLogo />
            <p className="mt-2 text-xs text-muted-foreground">
              Understand your patterns. Anticipate stress. Prepare ahead.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-muted-foreground">
            <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link>
            <Link to="/forecast" className="hover:text-foreground">Stress Forecast</Link>
            <Link to="/baseline" className="hover:text-foreground">Personal Baseline</Link>
            <Link to="/login" className="hover:text-foreground">Sign In</Link>
            <Link to="/signup" className="hover:text-foreground">Create Account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
