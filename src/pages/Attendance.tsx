import { useMemo, useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/store/useAuth";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, X, Clock, FileMinus, Save } from "lucide-react";
import { todayISO } from "@/lib/format";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/types/domain";

const Attendance = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const { classes, students, attendance, assignments, bulkSetAttendance } = useStore();

  // teacher: only classes they teach
  const availableClasses = useMemo(() => {
    if (user?.role === "teacher" && user.profileId) {
      const ids = new Set(assignments.filter((a) => a.teacherId === user.profileId).map((a) => a.classId));
      return classes.filter((c) => ids.has(c.id));
    }
    return classes;
  }, [classes, assignments, user]);

  const [classId, setClassId] = useState<string>(availableClasses[0]?.id ?? "");
  const [date, setDate] = useState<string>(todayISO());
  const [draft, setDraft] = useState<Record<string, AttendanceStatus>>({});

  const classStudents = useMemo(() => students.filter((s) => s.classId === classId), [students, classId]);

  // Load saved attendance for this class+date
  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    for (const s of classStudents) {
      const rec = attendance.find((a) => a.studentId === s.id && a.date === date);
      next[s.id] = rec?.status ?? "present";
    }
    setDraft(next);
  }, [classId, date, classStudents, attendance]);

  const setStatus = (sid: string, st: AttendanceStatus) => setDraft((d) => ({ ...d, [sid]: st }));

  const markAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    for (const s of classStudents) next[s.id] = "present";
    setDraft(next);
  };

  const save = () => {
    bulkSetAttendance(classStudents.map((s) => ({ studentId: s.id, classId, date, status: draft[s.id] ?? "present" })));
    toast.success(t("att.saved"));
  };

  const summary = useMemo(() => {
    const total = classStudents.length;
    const present = Object.values(draft).filter((s) => s === "present" || s === "late").length;
    const absent = Object.values(draft).filter((s) => s === "absent").length;
    const late = Object.values(draft).filter((s) => s === "late").length;
    return { total, present, absent, late };
  }, [draft, classStudents]);

  if (!classId) {
    return (
      <div className="p-6 md:p-10 max-w-7xl mx-auto">
        <PageHeader title={t("att.title")} description={t("att.subtitle")} />
        <Card><CardContent className="p-10 text-center text-muted-foreground">{t("att.selectClass")}</CardContent></Card>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <PageHeader title={t("att.title")} description={t("att.subtitle")} />

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <Select value={classId} onValueChange={setClassId}>
          <SelectTrigger className="sm:w-64"><SelectValue /></SelectTrigger>
          <SelectContent>{availableClasses.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
        </Select>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="sm:w-48" />
        <div className="flex-1" />
        <Button variant="outline" size="sm" onClick={markAllPresent}>{t("att.markAll.present")}</Button>
        <Button onClick={save} className="gap-1.5"><Save className="h-4 w-4" />{t("att.save")}</Button>
      </div>

      <Card className="mb-4">
        <CardContent className="p-3 text-sm font-mono text-muted-foreground">
          {t("att.summary", summary)}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("std.no")}</TableHead>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead className="text-end">{t("common.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classStudents.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : classStudents.map((s) => {
                const st = draft[s.id] ?? "present";
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.studentNo}</TableCell>
                    <TableCell className="font-medium">{s.fullName}</TableCell>
                    <TableCell className="text-end">
                      <div className="inline-flex rounded-md overflow-hidden border border-border">
                        <StatusBtn active={st === "present"} onClick={() => setStatus(s.id, "present")} variant="success" icon={Check} label={t("att.status.present")} />
                        <StatusBtn active={st === "late"}    onClick={() => setStatus(s.id, "late")}    variant="warning" icon={Clock} label={t("att.status.late")} />
                        <StatusBtn active={st === "excused"} onClick={() => setStatus(s.id, "excused")} variant="muted" icon={FileMinus} label={t("att.status.excused")} />
                        <StatusBtn active={st === "absent"}  onClick={() => setStatus(s.id, "absent")}  variant="destructive" icon={X} label={t("att.status.absent")} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

type Variant = "success" | "warning" | "destructive" | "muted";
const variantClass: Record<Variant, string> = {
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  muted: "bg-muted text-foreground",
};

const StatusBtn = ({ active, onClick, variant, icon: Icon, label }: { active: boolean; onClick: () => void; variant: Variant; icon: typeof Check; label: string }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    className={cn(
      "px-2.5 py-1.5 transition-colors flex items-center gap-1 text-xs",
      active ? variantClass[variant] : "bg-card text-muted-foreground hover:bg-secondary",
    )}
  >
    <Icon className="h-3.5 w-3.5" />
    <span className="hidden sm:inline">{label}</span>
  </button>
);

export default Attendance;
