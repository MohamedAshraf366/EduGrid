import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/store/useAuth";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { Exam, ExamType } from "@/types/domain";

const Exams = () => {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { exams, classes, subjects, assignments, addExam, updateExam, removeExam } = useStore();

  const visible = useMemo(() => {
    if (user?.role === "teacher" && user.profileId) {
      return exams.filter((e) => assignments.some((a) => a.teacherId === user.profileId && a.classId === e.classId && a.subjectId === e.subjectId));
    }
    return exams;
  }, [exams, assignments, user]);

  const sorted = useMemo(() => [...visible].sort((a, b) => b.date.localeCompare(a.date)), [visible]);

  const empty: Omit<Exam, "id"> = { name: "", type: "quiz", classId: classes[0]?.id ?? "", subjectId: subjects[0]?.id ?? "", date: new Date().toISOString().slice(0, 10), maxScore: 20, weight: 10 };
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Exam | null>(null);
  const [form, setForm] = useState<Omit<Exam, "id">>(empty);

  const onAdd = () => { setEditing(null); setForm(empty); setOpen(true); };
  const onEdit = (e: Exam) => { setEditing(e); setForm({ ...e }); setOpen(true); };
  const onSave = () => {
    if (!form.name) return;
    if (editing) updateExam(editing.id, form);
    else addExam(form);
    setOpen(false);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader title={t("exm.title")} description={t("exm.subtitle")}
        actions={<Button onClick={onAdd} className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5"><Plus className="h-4 w-4" />{t("exm.add")}</Button>} />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead>{t("exm.type")}</TableHead>
                <TableHead>{t("std.class")}</TableHead>
                <TableHead>{t("nav.subjects")}</TableHead>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("exm.maxScore")}</TableHead>
                <TableHead>{t("exm.weight")}</TableHead>
                <TableHead className="text-end">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : sorted.map((e) => {
                const cls = classes.find((c) => c.id === e.classId);
                const sub = subjects.find((s) => s.id === e.subjectId);
                return (
                  <TableRow key={e.id}>
                    <TableCell className="font-medium">{e.name}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-[10px]">{t(`exm.type.${e.type}`)}</Badge></TableCell>
                    <TableCell>{cls?.name}</TableCell>
                    <TableCell>{sub?.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(e.date, lang)}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">{e.maxScore}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">{e.weight}%</TableCell>
                    <TableCell className="text-end">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => onEdit(e)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { if (confirm(t("common.confirm.delete"))) removeExam(e.id); }}>
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? t("exm.edit") : t("exm.new")}</DialogTitle></DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><F label={t("common.name")}><Input value={form.name} onChange={(ev) => setForm({ ...form, name: ev.target.value })} /></F></div>
            <F label={t("exm.type")}>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as ExamType })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="quiz">{t("exm.type.quiz")}</SelectItem>
                  <SelectItem value="midterm">{t("exm.type.midterm")}</SelectItem>
                  <SelectItem value="final">{t("exm.type.final")}</SelectItem>
                  <SelectItem value="assignment">{t("exm.type.assignment")}</SelectItem>
                </SelectContent>
              </Select>
            </F>
            <F label={t("common.date")}><Input type="date" value={form.date} onChange={(ev) => setForm({ ...form, date: ev.target.value })} /></F>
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
            <F label={t("exm.maxScore")}><Input type="number" min={1} value={form.maxScore} onChange={(ev) => setForm({ ...form, maxScore: +ev.target.value })} /></F>
            <F label={t("exm.weight")}><Input type="number" min={0} max={100} value={form.weight} onChange={(ev) => setForm({ ...form, weight: +ev.target.value })} /></F>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button onClick={onSave}>{editing ? t("common.update") : t("common.create")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const F = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div><Label className="text-xs mb-1.5 block">{label}</Label>{children}</div>
);

export default Exams;
