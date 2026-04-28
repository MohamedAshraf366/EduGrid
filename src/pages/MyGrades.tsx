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

const MyGrades = () => {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { exams, grades, subjects, students } = useStore();

  // For parents: select among children. For students: themselves.
  const studentIds = useMemo(() => {
    if (!user) return [];
    if (user.role === "parent") return students.filter((s) => s.parentId === user.profileId).map((s) => s.id);
    return user.profileId ? [user.profileId] : [];
  }, [user, students]);

  const [activeId, setActiveId] = useState<string>(studentIds[0] ?? "");

  const myGrades = useMemo(() => grades.filter((g) => g.studentId === activeId), [grades, activeId]);
  const rows = myGrades.map((g) => {
    const e = exams.find((x) => x.id === g.examId);
    const s = e ? subjects.find((x) => x.id === e.subjectId) : null;
    const pct = e ? Math.round((g.score / e.maxScore) * 100) : 0;
    return { g, e, s, pct };
  }).filter((r) => r.e).sort((a, b) => (b.e!.date.localeCompare(a.e!.date)));

  const avg = rows.length ? Math.round((rows.reduce((sum, r) => sum + r.pct, 0) / rows.length) * 10) / 10 : 0;

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <PageHeader title={t("nav.mygrades")} />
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

      <Card className="mb-4">
        <CardContent className="p-3 text-sm">
          <span className="text-muted-foreground text-xs uppercase tracking-wider me-2">{t("grd.average")}</span>
          <span className={cn("font-mono font-semibold text-lg", avg >= 60 ? "text-success" : "text-destructive")}>{avg}%</span>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("nav.subjects")}</TableHead>
                <TableHead>{t("exm.title")}</TableHead>
                <TableHead>{t("exm.type")}</TableHead>
                <TableHead>{t("grd.score")}</TableHead>
                <TableHead>{t("grd.percentage")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : rows.map(({ g, e, s, pct }) => (
                <TableRow key={g.id}>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(e!.date, lang)}</TableCell>
                  <TableCell>{s?.name}</TableCell>
                  <TableCell className="font-medium">{e!.name}</TableCell>
                  <TableCell><Badge variant="secondary" className="text-[10px]">{t(`exm.type.${e!.type}`)}</Badge></TableCell>
                  <TableCell className="font-mono tabular-nums">{g.score}/{e!.maxScore}</TableCell>
                  <TableCell><span className={cn("font-mono font-semibold", pct >= 60 ? "text-success" : "text-destructive")}>{pct}%</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default MyGrades;
