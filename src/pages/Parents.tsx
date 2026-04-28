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
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import type { Parent } from "@/types/domain";

const empty: Omit<Parent, "id"> = { fullName: "", phone: "", email: "", studentIds: [] };

const Parents = () => {
  const { t } = useI18n();
  const { parents, students, addParent, updateParent, removeParent } = useStore();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Parent | null>(null);
  const [form, setForm] = useState<Omit<Parent, "id">>(empty);

  const visible = useMemo(() => {
    if (!search) return parents;
    const q = search.toLowerCase();
    return parents.filter((x) => x.fullName.toLowerCase().includes(q));
  }, [parents, search]);

  const onAdd = () => { setEditing(null); setForm(empty); setOpen(true); };
  const onEdit = (x: Parent) => { setEditing(x); setForm({ ...x }); setOpen(true); };
  const onSave = () => {
    if (!form.fullName) return;
    if (editing) updateParent(editing.id, form);
    else addParent(form);
    setOpen(false);
  };

  const toggleStudent = (sid: string) =>
    setForm((f) => ({ ...f, studentIds: f.studentIds.includes(sid) ? f.studentIds.filter((x) => x !== sid) : [...f.studentIds, sid] }));

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader title={t("par.title")} description={t("par.subtitle")}
        actions={<Button onClick={onAdd} className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5"><Plus className="h-4 w-4" />{t("par.add")}</Button>} />

      <div className="relative mb-4">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("common.search")} className="ps-9" />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead>{t("common.phone")}</TableHead>
                <TableHead>{t("common.email")}</TableHead>
                <TableHead>{t("par.children")}</TableHead>
                <TableHead className="text-end">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : visible.map((p) => {
                const linkedKids = students.filter((s) => s.parentId === p.id || p.studentIds.includes(s.id));
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.fullName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{p.phone}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{p.email}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {linkedKids.map((k) => <Badge key={k.id} variant="secondary" className="text-[10px]">{k.fullName}</Badge>)}
                        {linkedKids.length === 0 && <span className="text-xs text-muted-foreground">—</span>}
                      </div>
                    </TableCell>
                    <TableCell className="text-end">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => onEdit(p)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { if (confirm(t("common.confirm.delete"))) removeParent(p.id); }}>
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
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? t("par.edit") : t("par.new")}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <F label={t("common.fullName")}><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></F>
            <F label={t("common.phone")}><Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></F>
            <F label={t("common.email")}><Input value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></F>
            <div>
              <Label className="text-xs mb-1.5 block">{t("par.children")}</Label>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-auto p-2 rounded-md border border-border">
                {students.map((s) => (
                  <Badge key={s.id} role="button" tabIndex={0} onClick={() => toggleStudent(s.id)}
                    variant={form.studentIds.includes(s.id) ? "default" : "outline"} className="cursor-pointer">
                    {s.fullName}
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

export default Parents;
