import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  ClipboardCheck,
  Home,
  Leaf,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  TrendingUp,
} from "lucide-react";
import { MindWeatherLogo } from "@/components/brand/MindWeatherLogo";
import { useAppContext } from "@/context/AppContext";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard" as const, icon: Home, keywords: "overview home summary" },
  { label: "Stress Forecast", to: "/forecast" as const, icon: TrendingUp, keywords: "prediction 3-day outlook risk" },
  { label: "Personal Baseline", to: "/baseline" as const, icon: Activity, keywords: "sleep hrv mood normal range" },
  { label: "Prevention Plan", to: "/prevention" as const, icon: Leaf, keywords: "actions recommendations habits" },
  { label: "Insights & History", to: "/insights" as const, icon: BarChart3, keywords: "trends charts outcomes history" },
  { label: "Daily Check-ins", to: "/check-ins" as const, icon: ClipboardCheck, keywords: "log mood stress sleep activity food habits hydration mindfulness screen time social connection" },
  { label: "Profile & Settings", to: "/settings" as const, icon: Settings, keywords: "account privacy export theme" },
];

function SidebarNav({
  pathname,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-6 pt-8 pb-6">
        <Link to="/" onClick={onNavigate} className="block focus:outline-none">
          <MindWeatherLogo variant="stacked" />
        </Link>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 space-y-1.5 px-3.5 py-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useRouterState({ select: (s) => s.location });
  const { theme, setTheme, user, logout } = useAppContext();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const initials = (user?.name ?? "Sarah Lindqvist")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const matchingRoutes = searchQuery.trim()
    ? NAV_ITEMS.filter(
        (item) =>
          item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.keywords.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : [];

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out of Mind Weather");
    navigate({ to: "/login" });
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        <SidebarNav pathname={pathname} onLogout={handleLogout} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md">
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 sm:flex sm:justify-between sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open navigation menu"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground lg:hidden"
                  >
                    <Menu className="h-5 w-5" />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 border-r-0 p-0">
                  <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
                  <SidebarNav
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                    onLogout={() => {
                      setMobileOpen(false);
                      void handleLogout();
                    }}
                  />
                </SheetContent>
              </Sheet>

              <div className="relative w-full max-w-xs min-w-0">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 160)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search forecast, baseline, check-ins..."
                  aria-label="Search workspace"
                  className="h-10 w-full rounded-full border border-border bg-card pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                />
                {searchOpen && matchingRoutes.length > 0 ? (
                  <div className="absolute top-12 left-0 z-50 w-full rounded-2xl border border-border bg-card p-1.5 shadow-lg">
                    {matchingRoutes.map((item) => (
                      <button
                        key={item.to}
                        type="button"
                        onMouseDown={() => {
                          setSearchQuery("");
                          setSearchOpen(false);
                          navigate({ to: item.to });
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-foreground hover:bg-secondary"
                      >
                        <item.icon className="h-4 w-4 text-primary" />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div
                role="group"
                aria-label="Theme switcher"
                className="flex items-center rounded-full border border-border bg-card p-1"
              >
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  aria-label="Switch to light theme"
                  aria-pressed={theme === "light"}
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-full transition-colors",
                    theme === "light"
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Sun className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  aria-label="Switch to dark theme"
                  aria-pressed={theme === "dark"}
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-full transition-colors",
                    theme === "dark"
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Moon className="h-3.5 w-3.5" />
                </button>
              </div>

              <Link
                to="/settings"
                aria-label="Open profile and settings"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {initials}
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8 sm:py-9">{children}</main>
      </div>
    </div>
  );
}