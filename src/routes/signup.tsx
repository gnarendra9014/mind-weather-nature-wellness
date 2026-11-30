import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import ritualPhoto from "@/assets/prevention-morning-ritual.jpg";
import { MindWeatherLogo } from "@/components/brand/MindWeatherLogo";
import { useAppContext } from "@/context/AppContext";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create Account — Mind Weather" },
      { name: "description", content: "Create your Mind Weather account and establish your personal stress baseline." },
      { property: "og:title", content: "Create Account — Mind Weather" },
      { property: "og:description", content: "Create your Mind Weather account and establish your personal stress baseline." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const { register } = useAppContext();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Choose a password of at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      toast.success("Account created. Let's establish your initial baseline.");
      navigate({ to: "/onboarding" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img src={ritualPhoto} alt="Warm herbal tea and open journal on a sunlit wooden table" className="h-full w-full object-cover" />
        <div className="photo-scrim-dark absolute inset-0" />
        <div className="relative flex h-full flex-col justify-between p-12 text-forest-foreground">
          <Link to="/">
            <MindWeatherLogo variant="sidebar" />
          </Link>
          <div className="max-w-md">
            <p className="font-editorial text-3xl leading-snug">
              Build a steadier week with personalized 1–3 day stress forecasting.
            </p>
            <p className="mt-3 text-sm text-forest-foreground/80">
              Start with a calm 2-minute onboarding to capture your routine and sleep patterns.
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
          <h1 className="font-editorial text-4xl text-foreground">Create your account</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Ready for backend auth integration via <code className="text-xs">/api/auth/register</code>.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            {error ? (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
                {error}
              </div>
            ) : null}

            <div>
              <label htmlFor="signup-name" className="block text-sm font-medium text-foreground">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sarah Lindqvist"
                className="mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-foreground">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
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

            <div>
              <label htmlFor="signup-confirm" className="block text-sm font-medium text-foreground">
                Confirm password
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="mt-1.5 h-11 w-full rounded-xl border border-input bg-card px-3.5 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {submitting ? "Creating account..." : "Continue to Onboarding"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}