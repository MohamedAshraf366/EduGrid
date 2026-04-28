import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/store/useAuth";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/types/domain";

const statusColor: Record<AttendanceStatus, string> = {
  present: "bg-success/15 text-success",
  late: "bg-warning/15 text-warning",
  excused: "bg-muted text-muted-foreground",
  absent: "bg-destructive/15 text-destructive",
};

const MyAttendance = () => {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { attendance, students } = useStore();

  const studentIds = useMemo(() => {
    if (!user) return [];
    if (user.role === "parent") return students.filter((s) => s.parentId === user.profileId).map((s) => s.id);
    return user.profileId ? [user.profileId] : [];
  }, [user, students]);

  const [activeId, setActiveId] = useState<string>(studentIds[0] ?? "");

  const records = useMemo(
    () => attendance.filter((a) => a.studentId === activeId).sort((a, b) => b.date.localeCompare(a.date)),
    [attendance, activeId],
  );

  const summary = useMemo(() => {
    const total = records.length;
    const present = records.filter((r) => r.status === "present").length;
    const late = records.filter((r) => r.status === "late").length;
    const absent = records.filter((r) => r.status === "absent").length;
    const excused = records.filter((r) => r.status === "excused").length;
    const rate = total ? Math.round(((present + late) / total) * 100) : 0;
    return { total, present, late, absent, excused, rate };
  }, [records]);

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <PageHeader title={t("nav.myattendance")} />
      {studentIds.length > 1 && (
        <div className="mb-4 max-w-xs">
          <Select value={activeId} onValueChange={setActiveId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {studentIds.map((id) => {
                const s = students.find((x) => x.id === id);
                return s ? <SelectItem key={id} value={id}>{s.fullName}</SelectItem> : null;
              })}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
        <Stat label={t("dash.my.attendance.rate")} value={`${summary.rate}%`} highlight />
        <Stat label={t("att.status.present")} value={summary.present} />
        <Stat label={t("att.status.late")} value={summary.late} />
        <Stat label={t("att.status.excused")} value={summary.excused} />
        <Stat label={t("att.status.absent")} value={summary.absent} />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("common.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.length === 0 ? (
                <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="text-sm">{formatDate(r.date, lang)}</TableCell>
                  <TableCell><Badge className={cn("text-[10px] border-transparent", statusColor[r.status])}>{t(`att.status.${r.status}`)}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

const Stat = ({ label, value, highlight }: { label: string; value: React.ReactNode; highlight?: boolean }) => (
  <Card>
    <CardContent className="p-3">
      <div className="text-[10px] uppercase text-muted-foreground font-mono">{label}</div>
      <div className={cn("text-2xl font-display font-semibold tabular-nums", highlight && "text-primary")}>{value}</div>
    </CardContent>
  </Card>
);

export default MyAttendance;
