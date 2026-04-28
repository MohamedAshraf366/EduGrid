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
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { Student, Gender } from "@/types/domain";

const empty = (classes: { id: string }[]): Omit<Student, "id"> => ({
  studentNo: "",
  fullName: "",
  gender: "male",
  dob: "",
  classId: classes[0]?.id ?? "",
  parentId: undefined,
  enrollmentDate: new Date().toISOString().slice(0, 10),
  guardianPhone: "",
  address: "",
});

const Students = () => {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { students, classes, parents, assignments, addStudent, updateStudent, removeStudent } = useStore();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState<Omit<Student, "id">>(empty(classes));

  // Teachers see only their classes
  const visibleStudents = useMemo(() => {
    let arr = students;
    if (user?.role === "teacher" && user.profileId) {
      const myClassIds = new Set(assignments.filter((a) => a.teacherId === user.profileId).map((a) => a.classId));
      arr = arr.filter((s) => myClassIds.has(s.classId));
    }
    if (classFilter !== "all") arr = arr.filter((s) => s.classId === classFilter);
    if (search) {
      const q = search.toLowerCase();
      arr = arr.filter((s) =>
        s.fullName.toLowerCase().includes(q) || s.studentNo.toLowerCase().includes(q),
      );
    }
    return arr;
  }, [students, user, assignments, classFilter, search]);

  const canEdit = user?.role === "admin";

  const onAdd = () => { setEditing(null); setForm(empty(classes)); setOpen(true); };
  const onEdit = (s: Student) => { setEditing(s); setForm({ ...s }); setOpen(true); };
  const onSave = () => {
    if (!form.fullName || !form.studentNo || !form.classId) return;
    if (editing) updateStudent(editing.id, form);
    else addStudent(form);
    setOpen(false);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader
        title={t("std.title")}
        description={t("std.subtitle")}
        actions={canEdit && (
          <Button onClick={onAdd} className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5">
            <Plus className="h-4 w-4" /> {t("std.add")}
          </Button>
        )}
      />

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("common.search")} className="ps-9" />
        </div>
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="sm:w-56"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("std.no")}</TableHead>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead>{t("std.class")}</TableHead>
                <TableHead>{t("common.gender")}</TableHead>
                <TableHead>{t("std.dob")}</TableHead>
                <TableHead>{t("std.parent")}</TableHead>
                {canEdit && <TableHead className="text-end">{t("common.actions")}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleStudents.length === 0 ? (
                <TableRow><TableCell colSpan={canEdit ? 7 : 6} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : visibleStudents.map((s) => {
                const cls = classes.find((c) => c.id === s.classId);
                const par = parents.find((p) => p.id === s.parentId);
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.studentNo}</TableCell>
                    <TableCell className="font-medium">{s.fullName}</TableCell>
                    <TableCell>{cls?.name}</TableCell>
                    <TableCell><Badge variant="outline">{t(`common.${s.gender}`)}</Badge></TableCell>
                    <TableCell className="text-muted-foreground text-sm">{formatDate(s.dob, lang)}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{par?.fullName ?? "—"}</TableCell>
                    {canEdit && (
                      <TableCell className="text-end">
                        <div className="flex gap-1 justify-end">
                          <Button variant="ghost" size="icon" onClick={() => onEdit(s)}><Pencil className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => { if (confirm(t("common.confirm.delete"))) removeStudent(s.id); }}>
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? t("std.edit") : t("std.new")}</DialogTitle></DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t("std.no")}>
              <Input value={form.studentNo} onChange={(e) => setForm({ ...form, studentNo: e.target.value })} />
            </Field>
            <Field label={t("common.fullName")}>
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </Field>
            <Field label={t("common.gender")}>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as Gender })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">{t("common.male")}</SelectItem>
                  <SelectItem value="female">{t("common.female")}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label={t("std.dob")}>
              <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </Field>
            <Field label={t("std.class")}>
              <Select value={form.classId} onValueChange={(v) => setForm({ ...form, classId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label={t("std.parent")}>
              <Select value={form.parentId ?? "__none"} onValueChange={(v) => setForm({ ...form, parentId: v === "__none" ? undefined : v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">{t("std.noParent")}</SelectItem>
                  {parents.map((p) => <SelectItem key={p.id} value={p.id}>{p.fullName}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label={t("std.enrollDate")}>
              <Input type="date" value={form.enrollmentDate} onChange={(e) => setForm({ ...form, enrollmentDate: e.target.value })} />
            </Field>
            <Field label={t("std.guardianPhone")}>
              <Input value={form.guardianPhone ?? ""} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label={t("std.address")}>
                <Input value={form.address ?? ""} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </Field>
            </div>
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

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <Label className="text-xs mb-1.5 block">{label}</Label>
    {children}
  </div>
);

export default Students;
