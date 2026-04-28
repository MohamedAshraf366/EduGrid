import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/theme";
import { Button } from "@/components/ui/button";

export const ThemeToggle = () => {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggle}
      className="gap-2 bg-secondary/40 border-border/60 hover:bg-secondary"
      title={isDark ? "Switch to light" : "Switch to dark"}
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      <span className="font-mono text-xs tracking-wider uppercase">
        {isDark ? "Light" : "Dark"}
      </span>
    </Button>
  );
};
