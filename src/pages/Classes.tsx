import { useState } from "react";
import { useStore } from "@/store/useStore";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { SchoolClass } from "@/types/domain";

const empty: Omit<SchoolClass, "id"> = { name: "", grade: 1, section: "A", capacity: 30, homeroomTeacherId: undefined };

const Classes = () => {
  const { t } = useI18n();
  const { classes, teachers, students, addClass, updateClass, removeClass } = useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [form, setForm] = useState<Omit<SchoolClass, "id">>(empty);

  const onAdd = () => { setEditing(null); setForm(empty); setOpen(true); };
  const onEdit = (c: SchoolClass) => { setEditing(c); setForm({ ...c }); setOpen(true); };
  const onSave = () => {
    if (!form.name) return;
    if (editing) updateClass(editing.id, form);
    else addClass(form);
    setOpen(false);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader title={t("cls.title")} description={t("cls.subtitle")}
        actions={<Button onClick={onAdd} className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5"><Plus className="h-4 w-4" />{t("cls.add")}</Button>} />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead>{t("cls.grade")}</TableHead>
                <TableHead>{t("cls.section")}</TableHead>
                <TableHead>{t("cls.homeroom")}</TableHead>
                <TableHead>{t("cls.enrolled")}</TableHead>
                <TableHead>{t("cls.capacity")}</TableHead>
                <TableHead className="text-end">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classes.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : classes.map((c) => {
                const enrolled = students.filter((s) => s.classId === c.id).length;
                const tch = teachers.find((x) => x.id === c.homeroomTeacherId);
                return (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{c.grade}</TableCell>
                    <TableCell>{c.section}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{tch?.fullName ?? "—"}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums">{enrolled}</TableCell>
                    <TableCell className="font-mono text-sm tabular-nums text-muted-foreground">{c.capacity}</TableCell>
                    <TableCell className="text-end">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => onEdit(c)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { if (confirm(t("common.confirm.delete"))) removeClass(c.id); }}>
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
          <DialogHeader><DialogTitle>{editing ? t("cls.edit") : t("cls.new")}</DialogTitle></DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><F label={t("common.name")}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Grade 5 - A" /></F></div>
            <F label={t("cls.grade")}><Input type="number" min={1} max={12} value={form.grade} onChange={(e) => setForm({ ...form, grade: +e.target.value })} /></F>
            <F label={t("cls.section")}><Input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} /></F>
            <F label={t("cls.capacity")}><Input type="number" min={1} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: +e.target.value })} /></F>
            <F label={t("cls.homeroom")}>
              <Select value={form.homeroomTeacherId ?? "__none"} onValueChange={(v) => setForm({ ...form, homeroomTeacherId: v === "__none" ? undefined : v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">—</SelectItem>
                  {teachers.map((t) => <SelectItem key={t.id} value={t.id}>{t.fullName}</SelectItem>)}
                </SelectContent>
              </Select>
            </F>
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

export default Classes;
