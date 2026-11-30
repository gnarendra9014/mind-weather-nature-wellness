import { cn } from "@/lib/utils";

interface MindWeatherLogoProps {
  variant?: "default" | "sidebar" | "stacked";
  className?: string;
}

export function MindWeatherLogo({ variant = "default", className }: MindWeatherLogoProps) {
  const isSidebar = variant === "sidebar" || variant === "stacked";
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        variant === "stacked" && "flex-col gap-2 text-center",
        className,
      )}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className={cn(
          "shrink-0",
          variant === "stacked" ? "h-10 w-10" : "h-7 w-7",
          isSidebar ? "text-sidebar-foreground" : "text-primary",
        )}
      >
        <path
          d="M20 7C15.5 7 12.2 9.7 11.4 13.6C8.8 14.5 7 17 7 20C7 22.8 8.6 25.2 11 26.2C11.4 29.8 14.5 32.5 18.2 32.5H19.4V7H20Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20 7C24.5 7 27.8 9.7 28.6 13.6C31.2 14.5 33 17 33 20C33 22.8 31.4 25.2 29 26.2C28.6 29.8 25.5 32.5 21.8 32.5H20.6V7H20Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 14C13.6 14.5 12.6 16.2 13.2 18M14 23C15.2 21.8 17 22 17.8 23.4M24.5 14C26.4 14.5 27.4 16.2 26.8 18M26 23C24.8 21.8 23 22 22.2 23.4"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={cn(
          "font-editorial tracking-tight",
          variant === "stacked" ? "text-xl" : "text-xl",
          isSidebar ? "text-sidebar-foreground" : "text-foreground",
        )}
      >
        Mind Weather
      </span>
    </div>
  );
}