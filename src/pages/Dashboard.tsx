import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/store/useAuth";
import { useStore } from "@/store/useStore";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GraduationCap, UserCog, School, CalendarCheck, Wallet, AlertCircle, FileBadge, ArrowRight, RotateCcw, TrendingUp } from "lucide-react";
import { formatSAR, formatDate, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

const Dashboard = () => {
  const { t, lang, dir } = useI18n();
  const { user } = useAuth();
  const store = useStore();

  if (!user) return null;

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return t("greet.morning");
    if (h < 18) return t("greet.afternoon");
    return t("greet.evening");
  })();

  const ArrowIcon = dir === "rtl"
    ? <ArrowRight className="h-4 w-4 ms-1.5 ltr-flip" />
    : <ArrowRight className="h-4 w-4 ms-1.5" />;

  // --------- ADMIN dashboard ---------
  if (user.role === "admin") {
    const today = todayISO();
    const todayAtt = store.attendance.filter((a) => a.date === today);
    const present = todayAtt.filter((a) => a.status === "present" || a.status === "late").length;
    const attRate = todayAtt.length ? Math.round((present / todayAtt.length) * 100) : 0;

    const collected = store.payments.reduce((s, p) => s + p.amount, 0);
    const pending = store.invoices.reduce((s, i) => s + (i.amount - i.paidAmount), 0);

    const upcomingExams = store.exams
      .filter((e) => new Date(e.date) >= new Date(today))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);

    const outstanding = store.invoices
      .filter((i) => i.status !== "paid")
      .slice(0, 5);

    const stats = [
      { label: t("dash.students.total"),  value: store.students.length, icon: GraduationCap, to: "/students",  hint: `${store.classes.length} ${t("nav.classes").toLowerCase()}` },
      { label: t("dash.teachers.total"),  value: store.teachers.length, icon: UserCog,       to: "/teachers" },
      { label: t("dash.classes.total"),   value: store.classes.length,  icon: School,        to: "/classes" },
      { label: t("dash.attendance.today"),value: `${attRate}%`,         icon: CalendarCheck, to: "/attendance", hint: `${present}/${todayAtt.length}` },
    ];

    return (
      <div className="relative">
        <div className="absolute inset-x-0 top-0 h-96 bg-gradient-hero pointer-events-none" />
        <div className="relative p-6 md:p-10 max-w-7xl mx-auto">
          <PageHeader
            eyebrow={`${greeting}, ${user.fullName}`}
            title={t("dash.overview")}
            actions={
              <Button variant="outline" size="sm" onClick={() => store.resetSeed()} className="gap-1.5">
                <RotateCcw className="h-4 w-4" /> {t("common.reset")}
              </Button>
            }
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
            {stats.map((s) => (
              <Link key={s.label} to={s.to} className="group">
                <Card className="bg-card/60 backdrop-blur border-border/60 hover:border-primary/40 hover:bg-card transition-all h-full">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-mono">
                        {s.label}
                      </span>
                      <div className="h-8 w-8 rounded-md bg-secondary/60 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                        <s.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                    <div className="text-3xl font-display font-semibold tabular-nums">{s.value}</div>
                    {s.hint && <div className="text-xs text-muted-foreground mt-1">{s.hint}</div>}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-6">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground font-mono">{t("dash.fees.collected")}</span>
                  <Wallet className="h-4 w-4 text-success" />
                </div>
                <div className="text-3xl font-display font-semibold text-success">{formatSAR(collected, lang)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground font-mono">{t("dash.fees.pending")}</span>
                  <AlertCircle className="h-4 w-4 text-warning" />
                </div>
                <div className="text-3xl font-display font-semibold text-warning">{formatSAR(pending, lang)}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-1 w-8 bg-primary rounded-full" />
                  <h2 className="text-sm font-display font-semibold">{t("dash.upcoming.exams")}</h2>
                </div>
                {upcomingExams.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t("common.empty")}</p>
                ) : (
                  <div className="space-y-2">
                    {upcomingExams.map((e) => {
                      const cls = store.classes.find((c) => c.id === e.classId);
                      const sub = store.subjects.find((s) => s.id === e.subjectId);
                      return (
                        <div key={e.id} className="flex items-center justify-between p-2.5 rounded-md hover:bg-secondary/50">
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{e.name}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">
                              {cls?.name} · {sub?.name}
                            </div>
                          </div>
                          <Badge variant="secondary" className="font-mono text-[10px]">
                            {formatDate(e.date, lang)}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
                <Button asChild variant="ghost" size="sm" className="mt-3 w-full">
                  <Link to="/exams">{t("nav.exams")} {ArrowIcon}</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-1 w-8 bg-primary rounded-full" />
                  <h2 className="text-sm font-display font-semibold">{t("dash.outstanding.invoices")}</h2>
                </div>
                {outstanding.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t("common.empty")}</p>
                ) : (
                  <div className="space-y-2">
                    {outstanding.map((i) => {
                      const std = store.students.find((s) => s.id === i.studentId);
                      return (
                        <div key={i.id} className="flex items-center justify-between p-2.5 rounded-md hover:bg-secondary/50">
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{std?.fullName}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">{i.invoiceNo}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold tabular-nums">{formatSAR(i.amount - i.paidAmount, lang)}</div>
                            <Badge variant={i.status === "partial" ? "secondary" : "outline"} className="text-[10px] mt-0.5">
                              {t(`inv.status.${i.status}`)}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <Button asChild variant="ghost" size="sm" className="mt-3 w-full">
                  <Link to="/invoices">{t("nav.invoices")} {ArrowIcon}</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // --------- TEACHER dashboard ---------
  if (user.role === "teacher") {
    const tid = user.profileId;
    const today = todayISO();
    const dow = new Date().getDay();
    const todaySlots = store.timetable
      .filter((s) => s.teacherId === tid && s.day === dow)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const myClasses = Array.from(new Set(store.assignments.filter((a) => a.teacherId === tid).map((a) => a.classId)));
    const myStudents = store.students.filter((s) => myClasses.includes(s.classId));
    const myUpcomingExams = store.exams
      .filter((e) => store.assignments.some((a) => a.teacherId === tid && a.classId === e.classId && a.subjectId === e.subjectId))
      .filter((e) => new Date(e.date) >= new Date(today))
      .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);

    return (
      <div className="p-6 md:p-10 max-w-7xl mx-auto">
        <PageHeader eyebrow={`${greeting}, ${user.fullName}`} title={t("dash.overview")} />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatTile label={t("nav.classes")} value={myClasses.length} icon={School} />
          <StatTile label={t("nav.students")} value={myStudents.length} icon={GraduationCap} />
          <StatTile label={t("dash.my.classes.today")} value={todaySlots.length} icon={CalendarCheck} />
          <StatTile label={t("dash.upcoming.exams")} value={myUpcomingExams.length} icon={FileBadge} />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5">
              <h2 className="text-sm font-display font-semibold mb-3">{t("dash.my.classes.today")}</h2>
              {todaySlots.length === 0 ? (
                <p className="text-xs text-muted-foreground">{t("dash.no.classes.today")}</p>
              ) : (
                <div className="space-y-2">
                  {todaySlots.map((s) => {
                    const cls = store.classes.find((c) => c.id === s.classId);
                    const sub = store.subjects.find((x) => x.id === s.subjectId);
                    return (
                      <div key={s.id} className="flex items-center justify-between p-2.5 rounded-md bg-secondary/40">
                        <div>
                          <div className="text-sm font-medium">{sub?.name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">{cls?.name} · {s.room}</div>
                        </div>
                        <Badge variant="outline" className="font-mono text-[10px]">{s.startTime}–{s.endTime}</Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <h2 className="text-sm font-display font-semibold mb-3">{t("dash.upcoming.exams")}</h2>
              {myUpcomingExams.length === 0 ? (
                <p className="text-xs text-muted-foreground">{t("common.empty")}</p>
              ) : (
                <div className="space-y-2">
                  {myUpcomingExams.map((e) => {
                    const cls = store.classes.find((c) => c.id === e.classId);
                    return (
                      <div key={e.id} className="flex items-center justify-between p-2.5 rounded-md bg-secondary/40">
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{e.name}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">{cls?.name}</div>
                        </div>
                        <Badge variant="secondary" className="font-mono text-[10px]">{formatDate(e.date, lang)}</Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // --------- STUDENT dashboard ---------
  if (user.role === "student") {
    const sid = user.profileId;
    const me = store.students.find((s) => s.id === sid);
    const myClass = store.classes.find((c) => c.id === me?.classId);
    const myAtt = store.attendance.filter((a) => a.studentId === sid);
    const present = myAtt.filter((a) => a.status === "present" || a.status === "late").length;
    const attRate = myAtt.length ? Math.round((present / myAtt.length) * 100) : 0;

    const myGrades = store.grades.filter((g) => g.studentId === sid);
    const avg = myGrades.length
      ? Math.round(
          (myGrades.reduce((s, g) => {
            const exam = store.exams.find((e) => e.id === g.examId);
            return s + (exam ? (g.score / exam.maxScore) * 100 : 0);
          }, 0) / myGrades.length) * 10,
        ) / 10
      : 0;

    const dow = new Date().getDay();
    const todaySlots = me ? store.timetable
      .filter((s) => s.classId === me.classId && s.day === dow)
      .sort((a, b) => a.startTime.localeCompare(b.startTime)) : [];

    return (
      <div className="p-6 md:p-10 max-w-7xl mx-auto">
        <PageHeader eyebrow={`${greeting}, ${user.fullName}`} title={myClass?.name ?? t("dash.overview")} />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
          <StatTile label={t("dash.my.average")} value={`${avg}%`} icon={TrendingUp} />
          <StatTile label={t("dash.my.attendance.rate")} value={`${attRate}%`} icon={CalendarCheck} />
          <StatTile label={t("dash.my.classes.today")} value={todaySlots.length} icon={School} />
        </div>

        <Card>
          <CardContent className="p-5">
            <h2 className="text-sm font-display font-semibold mb-3">{t("dash.my.classes.today")}</h2>
            {todaySlots.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("dash.no.classes.today")}</p>
            ) : (
              <div className="space-y-2">
                {todaySlots.map((s) => {
                  const sub = store.subjects.find((x) => x.id === s.subjectId);
                  const tch = store.teachers.find((x) => x.id === s.teacherId);
                  return (
                    <div key={s.id} className="flex items-center justify-between p-2.5 rounded-md bg-secondary/40">
                      <div>
                        <div className="text-sm font-medium">{sub?.name}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{tch?.fullName} · {s.room}</div>
                      </div>
                      <Badge variant="outline" className="font-mono text-[10px]">{s.startTime}–{s.endTime}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // --------- PARENT dashboard ---------
  if (user.role === "parent") {
    const pid = user.profileId;
    const myKids = store.students.filter((s) => s.parentId === pid);
    const myInvoices = store.invoices.filter((i) => myKids.some((k) => k.id === i.studentId));
    const totalDue = myInvoices.reduce((s, i) => s + (i.amount - i.paidAmount), 0);

    return (
      <div className="p-6 md:p-10 max-w-7xl mx-auto">
        <PageHeader eyebrow={`${greeting}, ${user.fullName}`} title={t("dash.children.summary")} />

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <StatTile label={t("dash.children.summary")} value={myKids.length} icon={GraduationCap} />
          <StatTile label={t("dash.fees.pending")} value={formatSAR(totalDue, lang)} icon={Wallet} className="text-warning" />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {myKids.map((k) => {
            const cls = store.classes.find((c) => c.id === k.classId);
            const grades = store.grades.filter((g) => g.studentId === k.id);
            const avg = grades.length
              ? Math.round((grades.reduce((s, g) => {
                  const e = store.exams.find((x) => x.id === g.examId);
                  return s + (e ? (g.score / e.maxScore) * 100 : 0);
                }, 0) / grades.length) * 10) / 10
              : 0;
            const att = store.attendance.filter((a) => a.studentId === k.id);
            const present = att.filter((a) => a.status === "present" || a.status === "late").length;
            const rate = att.length ? Math.round((present / att.length) * 100) : 0;
            return (
              <Card key={k.id}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-medium">{k.fullName}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{cls?.name} · {k.studentNo}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 rounded-md bg-secondary/40">
                      <div className="text-[10px] uppercase text-muted-foreground font-mono">{t("dash.my.average")}</div>
                      <div className="text-2xl font-display font-semibold">{avg}%</div>
                    </div>
                    <div className="p-3 rounded-md bg-secondary/40">
                      <div className="text-[10px] uppercase text-muted-foreground font-mono">{t("dash.my.attendance.rate")}</div>
                      <div className="text-2xl font-display font-semibold">{rate}%</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // --------- ACCOUNTANT dashboard ---------
  if (user.role === "accountant") {
    const collected = store.payments.reduce((s, p) => s + p.amount, 0);
    const pending = store.invoices.reduce((s, i) => s + (i.amount - i.paidAmount), 0);
    const overdueCount = store.invoices.filter((i) => i.status !== "paid" && new Date(i.dueDate) < new Date()).length;

    const recentPayments = [...store.payments].sort((a, b) => b.paidAt.localeCompare(a.paidAt)).slice(0, 6);

    return (
      <div className="p-6 md:p-10 max-w-7xl mx-auto">
        <PageHeader eyebrow={`${greeting}, ${user.fullName}`} title={t("dash.overview")} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          <StatTile label={t("dash.fees.collected")} value={formatSAR(collected, lang)} icon={Wallet} className="text-success" />
          <StatTile label={t("dash.fees.pending")} value={formatSAR(pending, lang)} icon={AlertCircle} className="text-warning" />
          <StatTile label={t("inv.status.overdue")} value={overdueCount} icon={AlertCircle} className="text-destructive" />
        </div>

        <Card>
          <CardContent className="p-5">
            <h2 className="text-sm font-display font-semibold mb-3">{t("nav.payments")}</h2>
            {recentPayments.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("common.empty")}</p>
            ) : (
              <div className="space-y-2">
                {recentPayments.map((p) => {
                  const inv = store.invoices.find((i) => i.id === p.invoiceId);
                  const std = store.students.find((s) => s.id === inv?.studentId);
                  return (
                    <div key={p.id} className="flex items-center justify-between p-2.5 rounded-md bg-secondary/40">
                      <div>
                        <div className="text-sm font-medium">{std?.fullName}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{inv?.invoiceNo} · {formatDate(p.paidAt, lang)}</div>
                      </div>
                      <div className="text-sm font-semibold tabular-nums text-success">{formatSAR(p.amount, lang)}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};

const StatTile = ({ label, value, icon: Icon, className }: { label: string; value: React.ReactNode; icon: typeof School; className?: string }) => (
  <Card>
    <CardContent className="p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-mono">{label}</span>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className={cn("text-3xl font-display font-semibold tabular-nums", className)}>{value}</div>
    </CardContent>
  </Card>
);

export default Dashboard;
