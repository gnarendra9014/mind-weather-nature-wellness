import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import forestPhoto from "@/assets/onboarding-misty-forest.jpg";
import { MindWeatherLogo } from "@/components/brand/MindWeatherLogo";
import { useAppContext } from "@/context/AppContext";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign In — Mind Weather" },
      { name: "description", content: "Sign in to your Mind Weather stress forecasting and prevention workspace." },
      { property: "og:title", content: "Sign In — Mind Weather" },
      { property: "og:description", content: "Sign in to your Mind Weather stress forecasting and prevention workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAppContext();
  const [email, setEmail] = useState("sarah@mindweather.app");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      toast.success("Welcome back to Mind Weather.");
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img src={forestPhoto} alt="Morning sunlight filtering through misty pine trees" className="h-full w-full object-cover" />
        <div className="photo-scrim-dark absolute inset-0" />
        <div className="relative flex h-full flex-col justify-between p-12 text-forest-foreground">
          <Link to="/">
            <MindWeatherLogo variant="sidebar" />
          </Link>
          <div className="max-w-md">
            <p className="font-editorial text-3xl leading-snug">
              Understand your patterns. Anticipate stress. Prepare ahead.
            </p>
            <p className="mt-3 text-sm text-forest-foreground/80">
              Your personal stress baseline and upcoming 1–3 day outlook await.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/">
              <MindWeatherLogo />
            </Link>
          </div>
          <h1 className="font-editorial text-4xl text-foreground">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to view your upcoming forecast and prevention plan.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            {error ? (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
                {error}
              </div>
            ) : null}

            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-foreground">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-input bg-card pr-11 pl-3.5 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {submitting ? "Signing in..." : "Sign In"}
            </button>

            <button
              type="button"
              onClick={() => {
                setEmail("sarah@mindweather.app");
                setPassword("mindweather-demo");
                setError(null);
              }}
              className="flex h-10 w-full items-center justify-center rounded-full border border-border bg-secondary/60 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
            >
              Fill demo credentials
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            New to Mind Weather?{" "}
            <Link to="/signup" className="font-medium text-primary underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}