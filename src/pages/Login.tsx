import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "@/store/useAuth";
import { useStore } from "@/store/useStore";
import { useI18n } from "@/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { GraduationCap, Shield, UserCog, BookOpen, Baby, Calculator } from "lucide-react";
import type { Role } from "@/types/domain";

const roleIcons: Record<Role, typeof Shield> = {
  admin: Shield,
  teacher: UserCog,
  student: BookOpen,
  parent: Baby,
  accountant: Calculator,
};

const Login = () => {
  const { t, dir } = useI18n();
  const { user, login } = useAuth();
  const { users } = useStore();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  const handleQuickLogin = (u: typeof users[number]) => {
    login({ id: u.id, username: u.username, fullName: u.fullName, role: u.role, profileId: u.profileId });
    navigate("/", { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find((u) => u.username.toLowerCase() === username.toLowerCase());
    if (found) handleQuickLogin(found);
  };

  return (
    <div className="min-h-screen flex bg-background" dir={dir}>
      {/* Branding side */}
      <div className="hidden lg:flex flex-1 bg-sidebar text-sidebar-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-60" />
        <div className="relative p-12 flex flex-col justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow">
              <GraduationCap className="h-6 w-6 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/50 font-medium">
                {t("brand.tag")}
              </div>
              <div className="text-xl font-display font-semibold text-white">
                {t("brand.name")}
              </div>
            </div>
          </div>
          <div className="max-w-md">
            <h1 className="text-4xl font-display font-semibold text-white leading-tight mb-4">
              {t("brand.tag")}
            </h1>
            <p className="text-sidebar-foreground/70 leading-relaxed">
              Students · Teachers · Classes · Attendance · Grades · Fees — one place.
            </p>
          </div>
          <div className="text-[10px] uppercase tracking-wider text-sidebar-foreground/40 font-mono">
            {t("nav.footer")}
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex-1 flex flex-col">
        <div className="flex justify-end gap-2 p-4">
          <ThemeToggle />
          <LanguageToggle />
        </div>

        <div className="flex-1 flex items-center justify-center px-6 pb-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h2 className="text-3xl font-display font-semibold mb-2">{t("auth.signin.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("auth.signin.subtitle")}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mb-8">
              <div>
                <Label htmlFor="username" className="text-xs">{t("auth.username")}</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-xs">{t("auth.password")}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <p className="text-[10px] text-muted-foreground mt-1.5">{t("auth.password.hint")}</p>
              </div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary-hover shadow-glow">
                {t("auth.signin")}
              </Button>
            </form>

            <div className="relative mb-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
                <span className="bg-background px-2 text-muted-foreground font-mono">
                  {t("auth.demo")}
                </span>
              </div>
            </div>

            <div className="grid gap-2">
              {users.map((u) => {
                const Icon = roleIcons[u.role];
                return (
                  <Card
                    key={u.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleQuickLogin(u)}
                    onKeyDown={(e) => e.key === "Enter" && handleQuickLogin(u)}
                    className="cursor-pointer hover:border-primary/50 hover:bg-secondary/40 transition-all"
                  >
                    <CardContent className="p-3 flex items-center gap-3">
                      <div className="h-9 w-9 rounded-md bg-secondary flex items-center justify-center">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{u.fullName}</div>
                        <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                          {u.username} · {t(`role.${u.role}`)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
