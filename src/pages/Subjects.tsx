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
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { Subject } from "@/types/domain";

const empty: Omit<Subject, "id"> = { code: "", name: "" };

const Subjects = () => {
  const { t } = useI18n();
  const { subjects, addSubject, updateSubject, removeSubject } = useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form, setForm] = useState<Omit<Subject, "id">>(empty);

  const onAdd = () => { setEditing(null); setForm(empty); setOpen(true); };
  const onEdit = (s: Subject) => { setEditing(s); setForm({ ...s }); setOpen(true); };
  const onSave = () => {
    if (!form.name || !form.code) return;
    if (editing) updateSubject(editing.id, form);
    else addSubject(form);
    setOpen(false);
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <PageHeader title={t("sub.title")} description={t("sub.subtitle")}
        actions={<Button onClick={onAdd} className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5"><Plus className="h-4 w-4" />{t("sub.add")}</Button>} />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("sub.code")}</TableHead>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead className="text-end">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : subjects.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-xs">{s.code}</TableCell>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell className="text-end">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" onClick={() => onEdit(s)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => { if (confirm(t("common.confirm.delete"))) removeSubject(s.id); }}>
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
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? t("sub.edit") : t("sub.new")}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label className="text-xs mb-1.5 block">{t("sub.code")}</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="MATH" /></div>
            <div><Label className="text-xs mb-1.5 block">{t("common.name")}</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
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

export default Subjects;
