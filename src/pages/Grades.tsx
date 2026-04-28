import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/store/useAuth";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const Grades = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const { exams, students, grades, classes, subjects, assignments, setGrade } = useStore();

  const visibleExams = useMemo(() => {
    if (user?.role === "teacher" && user.profileId) {
      return exams.filter((e) => assignments.some((a) => a.teacherId === user.profileId && a.classId === e.classId && a.subjectId === e.subjectId));
    }
    return exams;
  }, [exams, assignments, user]);

  const [examId, setExamId] = useState<string>(visibleExams[0]?.id ?? "");
  const exam = visibleExams.find((e) => e.id === examId);
  const cls = classes.find((c) => c.id === exam?.classId);
  const sub = subjects.find((s) => s.id === exam?.subjectId);
  const classStudents = useMemo(() => students.filter((s) => s.classId === exam?.classId), [students, exam]);

  const [draft, setDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const s of classStudents) {
      const g = grades.find((x) => x.examId === examId && x.studentId === s.id);
      next[s.id] = g ? String(g.score) : "";
    }
    setDraft(next);
  }, [examId, classStudents, grades]);

  const save = (sid: string) => {
    if (!exam) return;
    const raw = draft[sid];
    if (raw === "" || raw === undefined) return;
    const score = Math.max(0, Math.min(exam.maxScore, +raw));
    setGrade({ examId: exam.id, studentId: sid, score });
    toast.success(t("grd.saved"));
  };

  const saveAll = () => {
    if (!exam) return;
    for (const s of classStudents) {
      const raw = draft[s.id];
      if (raw === "" || raw === undefined) continue;
      const score = Math.max(0, Math.min(exam.maxScore, +raw));
      setGrade({ examId: exam.id, studentId: s.id, score });
    }
    toast.success(t("grd.saved"));
  };

  const avg = useMemo(() => {
    if (!exam) return 0;
    const scored = classStudents
      .map((s) => grades.find((g) => g.examId === exam.id && g.studentId === s.id))
      .filter(Boolean);
    if (scored.length === 0) return 0;
    return Math.round((scored.reduce((sum, g) => sum + (g!.score / exam.maxScore) * 100, 0) / scored.length) * 10) / 10;
  }, [exam, classStudents, grades]);

  if (visibleExams.length === 0) {
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto">
        <PageHeader title={t("grd.title")} description={t("grd.subtitle")} />
        <Card><CardContent className="p-10 text-center text-muted-foreground">{t("common.empty")}</CardContent></Card>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <PageHeader title={t("grd.title")} description={t("grd.subtitle")} />

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <Select value={examId} onValueChange={setExamId}>
          <SelectTrigger className="sm:w-96"><SelectValue /></SelectTrigger>
          <SelectContent>
            {visibleExams.map((e) => {
              const c = classes.find((x) => x.id === e.classId);
              return <SelectItem key={e.id} value={e.id}>{e.name} · {c?.name}</SelectItem>;
            })}
          </SelectContent>
        </Select>
        <div className="flex-1" />
        <Button onClick={saveAll} className="gap-1.5"><Save className="h-4 w-4" />{t("att.save")}</Button>
      </div>

      {exam && (
        <Card className="mb-4">
          <CardContent className="p-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div><span className="text-muted-foreground text-xs uppercase tracking-wider me-2">{t("std.class")}</span>{cls?.name}</div>
            <div><span className="text-muted-foreground text-xs uppercase tracking-wider me-2">{t("nav.subjects")}</span>{sub?.name}</div>
            <div><span className="text-muted-foreground text-xs uppercase tracking-wider me-2">{t("exm.maxScore")}</span><span className="font-mono">{exam.maxScore}</span></div>
            <div><span className="text-muted-foreground text-xs uppercase tracking-wider me-2">{t("grd.average")}</span><span className="font-mono font-semibold">{avg}%</span></div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("std.no")}</TableHead>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead>{t("grd.score")}</TableHead>
                <TableHead>{t("grd.percentage")}</TableHead>
                <TableHead className="text-end">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classStudents.map((s) => {
                const raw = draft[s.id] ?? "";
                const score = raw === "" ? null : +raw;
                const pct = score !== null && exam ? Math.round((score / exam.maxScore) * 100) : null;
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.studentNo}</TableCell>
                    <TableCell className="font-medium">{s.fullName}</TableCell>
                    <TableCell>
                      <Input
                        type="number" min={0} max={exam?.maxScore ?? 100}
                        value={raw}
                        onChange={(e) => setDraft((d) => ({ ...d, [s.id]: e.target.value }))}
                        className="w-24 h-8 font-mono"
                      />
                    </TableCell>
                    <TableCell>
                      {pct === null ? (
                        <span className="text-xs text-muted-foreground">{t("grd.notGraded")}</span>
                      ) : (
                        <span className={cn("font-mono font-semibold", pct >= 60 ? "text-success" : "text-destructive")}>{pct}%</span>
                      )}
                    </TableCell>
                    <TableCell className="text-end">
                      <Button variant="ghost" size="sm" onClick={() => save(s.id)}>{t("common.save")}</Button>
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

export default Grades;
