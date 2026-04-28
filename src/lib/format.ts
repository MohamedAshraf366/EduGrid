export const formatSAR = (n: number, lang: "en" | "ar" = "en") =>
  new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-US", {
    style: "currency",
    currency: "SAR",
    maximumFractionDigits: 2,
  }).format(n || 0);

export const formatDate = (iso: string, lang: "en" | "ar" = "en") => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-SA" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");
