import { useStore } from "@/store/useStore";
import { useAuth } from "@/store/useAuth";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";

const MyChildren = () => {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { students, classes, grades, exams, attendance } = useStore();

  if (!user) return null;
  const kids = students.filter((s) => s.parentId === user.profileId);

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <PageHeader title={t("nav.mychildren")} />
      <div className="grid md:grid-cols-2 gap-4">
        {kids.length === 0 ? (
          <Card><CardContent className="p-10 text-center text-muted-foreground">{t("common.empty")}</CardContent></Card>
        ) : kids.map((k) => {
          const cls = classes.find((c) => c.id === k.classId);
          const myGrades = grades.filter((g) => g.studentId === k.id);
          const avg = myGrades.length
            ? Math.round((myGrades.reduce((s, g) => {
                const e = exams.find((x) => x.id === g.examId);
                return s + (e ? (g.score / e.maxScore) * 100 : 0);
              }, 0) / myGrades.length) * 10) / 10
            : 0;
          const att = attendance.filter((a) => a.studentId === k.id);
          const present = att.filter((a) => a.status === "present" || a.status === "late").length;
          const rate = att.length ? Math.round((present / att.length) * 100) : 0;
          return (
            <Card key={k.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-medium text-lg">{k.fullName}</div>
                    <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">{cls?.name} · {k.studentNo}</div>
                  </div>
                  <Badge variant="outline">{t(`common.${k.gender}`)}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <Stat label={t("dash.my.average")} value={`${avg}%`} />
                  <Stat label={t("dash.my.attendance.rate")} value={`${rate}%`} />
                  <Stat label={t("std.dob")} value={formatDate(k.dob, lang)} small />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

const Stat = ({ label, value, small }: { label: string; value: string; small?: boolean }) => (
  <div className="p-3 rounded-md bg-secondary/40">
    <div className="text-[10px] uppercase text-muted-foreground font-mono mb-1">{label}</div>
    <div className={small ? "text-sm font-medium" : "text-2xl font-display font-semibold tabular-nums"}>{value}</div>
  </div>
);

export default MyChildren;
