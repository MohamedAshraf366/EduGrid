import { Languages } from "lucide-react";
import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";

export const LanguageToggle = () => {
  const { lang, setLang } = useI18n();
  const next = lang === "en" ? "ar" : "en";
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setLang(next)}
      className="gap-2 bg-secondary/40 border-border/60 hover:bg-secondary"
      title={`Switch to ${next === "ar" ? "Arabic" : "English"}`}
    >
      <Languages className="h-4 w-4" />
      <span className="font-mono text-xs tracking-wider">
        {lang === "en" ? "EN" : "ع"}
        <span className="text-muted-foreground mx-1">/</span>
        {lang === "en" ? "ع" : "EN"}
      </span>
    </Button>
  );
};
