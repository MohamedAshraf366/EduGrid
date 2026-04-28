import { NavLink, Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";
import { useAuth } from "@/store/useAuth";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";
import { navByRole } from "@/lib/nav";
import { getInitials } from "@/lib/format";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const AppShell = () => {
  const { t, dir } = useI18n();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;
  const sections = navByRole[user.role];
  const allItems = sections.flatMap((s) => s.items);

  const currentLabel = allItems.find((n) =>
    n.end ? location.pathname === n.to : location.pathname.startsWith(n.to),
  )?.labelKey;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-background w-full" dir={dir}>
      {/* Sidebar */}
      <aside className="no-print w-64 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col border-e border-sidebar-border relative">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <Link to="/" className="px-5 py-5 border-b border-sidebar-border group">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
              <GraduationCap className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/50 font-medium">
                {t("brand.tag")}
              </div>
              <div className="text-base font-display font-semibold text-white truncate">
                {t("brand.name")}
              </div>
            </div>
          </div>
        </Link>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {sections.map((section, idx) => (
            <div key={idx}>
              {section.labelKey && (
                <div className="px-3 mb-1.5 text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/40 font-mono">
                  {t(section.labelKey)}
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map(({ to, labelKey, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all relative",
                        isActive
                          ? "bg-sidebar-accent text-white"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-white",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute start-0 top-1.5 bottom-1.5 w-1 rounded-e-full bg-primary" />
                        )}
                        <Icon className={cn("h-4 w-4 shrink-0", isActive && "text-primary")} />
                        <span>{t(labelKey)}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-5 py-3 text-[10px] uppercase tracking-wider text-sidebar-foreground/40 border-t border-sidebar-border font-mono">
          {t("nav.footer")}
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="no-print sticky top-0 z-30 h-14 px-6 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-md">
          <div className="flex items-center gap-3 text-sm min-w-0">
            <span className="text-muted-foreground font-mono text-xs uppercase tracking-wider hidden sm:inline">
              {t("brand.name")}
            </span>
            <span className="text-border hidden sm:inline">/</span>
            <span className="font-medium text-foreground truncate">
              {currentLabel ? t(currentLabel) : ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-secondary transition-colors">
                <div className="h-7 w-7 rounded-full bg-gradient-primary text-primary-foreground text-xs font-semibold flex items-center justify-center">
                  {getInitials(user.fullName)}
                </div>
                <div className="hidden md:flex flex-col items-start leading-tight">
                  <span className="text-xs font-medium">{user.fullName}</span>
                  <span className="text-[10px] text-muted-foreground">{t(`role.${user.role}`)}</span>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="font-medium">{user.fullName}</div>
                  <div className="text-xs text-muted-foreground font-normal">{t(`role.${user.role}`)}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/login")}>
                  {t("auth.switch")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="h-4 w-4 me-2" />
                  {t("auth.signout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 min-w-0 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
