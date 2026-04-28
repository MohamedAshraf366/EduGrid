import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/store/useAuth";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Trash2, Printer } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TimetableSlot, DayOfWeek } from "@/types/domain";

const DAYS: DayOfWeek[] = [0, 1, 2, 3, 4]; // Sun..Thu (Saudi week)

const Timetable = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const { timetable, classes, subjects, teachers, students, addTimetableSlot, removeTimetableSlot } = useStore();

  const initialClassId = useMemo(() => {
    if (user?.role === "student") {
      const me = students.find((s) => s.id === user.profileId);
      return me?.classId ?? classes[0]?.id;
    }
    return classes[0]?.id;
  }, [user, students, classes]);

  const [classId, setClassId] = useState<string>(initialClassId ?? "");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<TimetableSlot, "id">>({
    classId: classId, subjectId: subjects[0]?.id ?? "", teacherId: teachers[0]?.id ?? "",
    day: 0, startTime: "08:00", endTime: "08:45", room: "",
  });

  const canEdit = user?.role === "admin";

  // teacher view: show their slots across classes
  const slots = useMemo(() => {
    if (user?.role === "teacher") return timetable.filter((s) => s.teacherId === user.profileId);
    return timetable.filter((s) => s.classId === classId);
  }, [timetable, classId, user]);

  const grouped = useMemo(() => {
    const map: Record<number, TimetableSlot[]> = {};
    DAYS.forEach((d) => (map[d] = []));
    for (const s of slots) {
      if (DAYS.includes(s.day)) map[s.day].push(s);
    }
    DAYS.forEach((d) => map[d].sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return map;
  }, [slots]);

  const onAdd = () => {
    setForm({ classId, subjectId: subjects[0]?.id ?? "", teacherId: teachers[0]?.id ?? "", day: 0, startTime: "08:00", endTime: "08:45", room: "" });
    setOpen(true);
  };

  const onSave = () => {
    if (!form.classId || !form.subjectId || !form.teacherId) return;
    addTimetableSlot(form);
    setOpen(false);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader title={t("tt.title")} description={t("tt.subtitle")}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5"><Printer className="h-4 w-4" />{t("common.print")}</Button>
            {canEdit && <Button onClick={onAdd} className="gap-1.5"><Plus className="h-4 w-4" />{t("tt.add")}</Button>}
          </div>
        } />

      {user?.role !== "teacher" && user?.role !== "student" && (
        <div className="mb-4 max-w-xs">
          <Select value={classId} onValueChange={setClassId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {DAYS.map((d) => (
          <Card key={d} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="px-3 py-2 bg-secondary/50 border-b border-border">
                <div className="text-xs font-semibold uppercase tracking-wider text-foreground">{t(`tt.day.${d}`)}</div>
              </div>
              <div className="p-2 space-y-1.5 min-h-[200px]">
                {grouped[d].length === 0 ? (
                  <div className="text-[10px] text-muted-foreground py-6 text-center font-mono">—</div>
                ) : grouped[d].map((s) => {
                  const sub = subjects.find((x) => x.id === s.subjectId);
                  const tch = teachers.find((x) => x.id === s.teacherId);
                  const cls = classes.find((x) => x.id === s.classId);
                  return (
                    <div key={s.id} className={cn("rounded-md border border-border bg-card p-2 group relative")}>
                      <div className="text-[10px] font-mono text-primary tracking-wider">{s.startTime}–{s.endTime}</div>
                      <div className="text-sm font-medium leading-tight">{sub?.name}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {user?.role === "teacher" ? cls?.name : tch?.fullName}
                        {s.room && <> · {s.room}</>}
                      </div>
                      {canEdit && (
                        <Button variant="ghost" size="icon" className="absolute top-1 end-1 h-5 w-5 opacity-0 group-hover:opacity-100 no-print"
                          onClick={() => removeTimetableSlot(s.id)}>
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{t("tt.new")}</DialogTitle></DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <F label={t("std.class")}>
              <Select value={form.classId} onValueChange={(v) => setForm({ ...form, classId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </F>
            <F label={t("nav.subjects")}>
              <Select value={form.subjectId} onValueChange={(v) => setForm({ ...form, subjectId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
              </Select>
            </F>
            <F label={t("role.teacher")}>
              <Select value={form.teacherId} onValueChange={(v) => setForm({ ...form, teacherId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{teachers.map((tch) => <SelectItem key={tch.id} value={tch.id}>{tch.fullName}</SelectItem>)}</SelectContent>
              </Select>
            </F>
            <F label={t("tt.day")}>
              <Select value={String(form.day)} onValueChange={(v) => setForm({ ...form, day: +v as DayOfWeek })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{[0,1,2,3,4,5,6].map((d) => <SelectItem key={d} value={String(d)}>{t(`tt.day.${d}`)}</SelectItem>)}</SelectContent>
              </Select>
            </F>
            <F label={t("tt.start")}><Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></F>
            <F label={t("tt.end")}><Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></F>
            <div className="sm:col-span-2"><F label={t("tt.room")}><Input value={form.room ?? ""} onChange={(e) => setForm({ ...form, room: e.target.value })} /></F></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button onClick={onSave}>{t("common.create")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const F = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div><Label className="text-xs mb-1.5 block">{label}</Label>{children}</div>
);

export default Timetable;
