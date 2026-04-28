import type { Role } from "@/types/domain";
import {
  LayoutDashboard, Users, GraduationCap, UserCog, School, BookOpen,
  CalendarCheck, FileBadge, GanttChart, CalendarDays, Receipt, Wallet, Banknote,
  type LucideIcon, BookMarked, ClipboardCheck, Baby,
} from "lucide-react";

export interface NavItem {
  to: string;
  labelKey: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavSection {
  labelKey?: string;
  items: NavItem[];
}

export const navByRole: Record<Role, NavSection[]> = {
  admin: [
    { items: [{ to: "/", labelKey: "nav.dashboard", icon: LayoutDashboard, end: true }] },
    {
      labelKey: "nav.section.people",
      items: [
        { to: "/students", labelKey: "nav.students", icon: GraduationCap },
        { to: "/teachers", labelKey: "nav.teachers", icon: UserCog },
        { to: "/parents",  labelKey: "nav.parents",  icon: Users },
      ],
    },
    {
      labelKey: "nav.section.academic",
      items: [
        { to: "/classes",    labelKey: "nav.classes",    icon: School },
        { to: "/subjects",   labelKey: "nav.subjects",   icon: BookOpen },
        { to: "/timetable",  labelKey: "nav.timetable",  icon: CalendarDays },
        { to: "/attendance", labelKey: "nav.attendance", icon: CalendarCheck },
        { to: "/exams",      labelKey: "nav.exams",      icon: FileBadge },
        { to: "/grades",     labelKey: "nav.grades",     icon: GanttChart },
      ],
    },
    {
      labelKey: "nav.section.finance",
      items: [
        { to: "/fees",     labelKey: "nav.fees",     icon: Wallet },
        { to: "/invoices", labelKey: "nav.invoices", icon: Receipt },
        { to: "/payments", labelKey: "nav.payments", icon: Banknote },
      ],
    },
  ],
  teacher: [
    { items: [{ to: "/", labelKey: "nav.dashboard", icon: LayoutDashboard, end: true }] },
    {
      labelKey: "nav.section.academic",
      items: [
        { to: "/timetable",  labelKey: "nav.timetable",  icon: CalendarDays },
        { to: "/attendance", labelKey: "nav.attendance", icon: ClipboardCheck },
        { to: "/exams",      labelKey: "nav.exams",      icon: FileBadge },
        { to: "/grades",     labelKey: "nav.grades",     icon: GanttChart },
        { to: "/students",   labelKey: "nav.students",   icon: GraduationCap },
      ],
    },
  ],
  student: [
    { items: [{ to: "/", labelKey: "nav.dashboard", icon: LayoutDashboard, end: true }] },
    {
      items: [
        { to: "/timetable",    labelKey: "nav.timetable",    icon: CalendarDays },
        { to: "/my/grades",    labelKey: "nav.mygrades",     icon: BookMarked },
        { to: "/my/attendance",labelKey: "nav.myattendance", icon: CalendarCheck },
      ],
    },
  ],
  parent: [
    { items: [{ to: "/", labelKey: "nav.dashboard", icon: LayoutDashboard, end: true }] },
    {
      items: [
        { to: "/my/children",  labelKey: "nav.mychildren",  icon: Baby },
        { to: "/my/grades",    labelKey: "nav.mygrades",    icon: BookMarked },
        { to: "/my/attendance",labelKey: "nav.myattendance",icon: CalendarCheck },
        { to: "/invoices",     labelKey: "nav.invoices",    icon: Receipt },
      ],
    },
  ],
  accountant: [
    { items: [{ to: "/", labelKey: "nav.dashboard", icon: LayoutDashboard, end: true }] },
    {
      labelKey: "nav.section.finance",
      items: [
        { to: "/fees",     labelKey: "nav.fees",     icon: Wallet },
        { to: "/invoices", labelKey: "nav.invoices", icon: Receipt },
        { to: "/payments", labelKey: "nav.payments", icon: Banknote },
        { to: "/students", labelKey: "nav.students", icon: GraduationCap },
      ],
    },
  ],
};

export const allRoutes = [
  "/students","/teachers","/parents","/classes","/subjects","/timetable",
  "/attendance","/exams","/grades","/fees","/invoices","/payments",
  "/my/children","/my/grades","/my/attendance",
];

export const routeAllowedFor = (path: string, role: Role): boolean => {
  const items = navByRole[role].flatMap((s) => s.items.map((i) => i.to));
  if (path === "/") return true;
  return items.some((i) => path === i || path.startsWith(i + "/"));
};
