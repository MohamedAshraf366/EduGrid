import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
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
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { formatDate, formatSAR } from "@/lib/format";
import type { Teacher, Gender } from "@/types/domain";

const empty: Omit<Teacher, "id"> = {
  staffNo: "", fullName: "", gender: "male", email: "", phone: "",
  hireDate: new Date().toISOString().slice(0, 10), subjectIds: [], salary: 0,
};

const Teachers = () => {
  const { t, lang } = useI18n();
  const { teachers, subjects, addTeacher, updateTeacher, removeTeacher } = useStore();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [form, setForm] = useState<Omit<Teacher, "id">>(empty);

  const visible = useMemo(() => {
    if (!search) return teachers;
    const q = search.toLowerCase();
    return teachers.filter((x) => x.fullName.toLowerCase().includes(q) || x.staffNo.toLowerCase().includes(q));
  }, [teachers, search]);

  const onAdd = () => { setEditing(null); setForm(empty); setOpen(true); };
  const onEdit = (x: Teacher) => { setEditing(x); setForm({ ...x }); setOpen(true); };
  const onSave = () => {
    if (!form.fullName || !form.staffNo) return;
    if (editing) updateTeacher(editing.id, form);
    else addTeacher(form);
    setOpen(false);
  };

  const toggleSubject = (sid: string) => {
    setForm((f) => ({
      ...f,
      subjectIds: f.subjectIds.includes(sid) ? f.subjectIds.filter((x) => x !== sid) : [...f.subjectIds, sid],
    }));
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader title={t("tch.title")} description={t("tch.subtitle")}
        actions={<Button onClick={onAdd} className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5"><Plus className="h-4 w-4" />{t("tch.add")}</Button>} />

      <div className="relative mb-4">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("common.search")} className="ps-9" />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("tch.staffNo")}</TableHead>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead>{t("tch.subjects")}</TableHead>
                <TableHead>{t("common.email")}</TableHead>
                <TableHead>{t("tch.hireDate")}</TableHead>
                <TableHead>{t("tch.salary")}</TableHead>
                <TableHead className="text-end">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : visible.map((x) => (
                <TableRow key={x.id}>
                  <TableCell className="font-mono text-xs">{x.staffNo}</TableCell>
                  <TableCell className="font-medium">{x.fullName}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {x.subjectIds.map((sid) => {
                        const s = subjects.find((q) => q.id === sid);
                        return s ? <Badge key={sid} variant="secondary" className="text-[10px]">{s.name}</Badge> : null;
                      })}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{x.email}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{formatDate(x.hireDate, lang)}</TableCell>
                  <TableCell className="font-mono text-sm tabular-nums">{formatSAR(x.salary, lang)}</TableCell>
                  <TableCell className="text-end">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" onClick={() => onEdit(x)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => { if (confirm(t("common.confirm.delete"))) removeTeacher(x.id); }}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? t("tch.edit") : t("tch.new")}</DialogTitle></DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <F label={t("tch.staffNo")}><Input value={form.staffNo} onChange={(e) => setForm({ ...form, staffNo: e.target.value })} /></F>
            <F label={t("common.fullName")}><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></F>
            <F label={t("common.gender")}>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as Gender })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">{t("common.male")}</SelectItem>
                  <SelectItem value="female">{t("common.female")}</SelectItem>
                </SelectContent>
              </Select>
            </F>
            <F label={t("tch.hireDate")}><Input type="date" value={form.hireDate} onChange={(e) => setForm({ ...form, hireDate: e.target.value })} /></F>
            <F label={t("common.email")}><Input value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></F>
            <F label={t("common.phone")}><Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></F>
            <F label={t("tch.salary")}><Input type="number" min={0} value={form.salary} onChange={(e) => setForm({ ...form, salary: +e.target.value })} /></F>
            <div className="sm:col-span-2">
              <Label className="text-xs mb-1.5 block">{t("tch.subjects")}</Label>
              <div className="flex flex-wrap gap-1.5">
                {subjects.map((s) => (
                  <Badge
                    key={s.id} role="button" tabIndex={0}
                    onClick={() => toggleSubject(s.id)}
                    variant={form.subjectIds.includes(s.id) ? "default" : "outline"}
                    className="cursor-pointer"
                  >
                    {s.name}
                  </Badge>
                ))}
              </div>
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

const F = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div><Label className="text-xs mb-1.5 block">{label}</Label>{children}</div>
);

export default Teachers;
