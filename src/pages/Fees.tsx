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
import { Plus, Trash2 } from "lucide-react";
import { formatDate, formatSAR } from "@/lib/format";
import type { FeeStructure } from "@/types/domain";

const empty: Omit<FeeStructure, "id"> = { name: "", grade: 1, amount: 0, dueDate: new Date().toISOString().slice(0, 10) };

const Fees = () => {
  const { t, lang } = useI18n();
  const { fees, addFee, removeFee } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<FeeStructure, "id">>(empty);

  const onSave = () => {
    if (!form.name) return;
    addFee(form);
    setOpen(false);
    setForm(empty);
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <PageHeader title={t("fee.title")} description={t("fee.subtitle")}
        actions={<Button onClick={() => setOpen(true)} className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5"><Plus className="h-4 w-4" />{t("fee.add")}</Button>} />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.name")}</TableHead>
                <TableHead>{t("cls.grade")}</TableHead>
                <TableHead>{t("common.amount")}</TableHead>
                <TableHead>{t("fee.dueDate")}</TableHead>
                <TableHead className="text-end">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fees.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : fees.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.name}</TableCell>
                  <TableCell>{f.grade}</TableCell>
                  <TableCell className="font-mono tabular-nums">{formatSAR(f.amount, lang)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(f.dueDate, lang)}</TableCell>
                  <TableCell className="text-end">
                    <Button variant="ghost" size="icon" onClick={() => { if (confirm(t("common.confirm.delete"))) removeFee(f.id); }}>
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{t("fee.new")}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label className="text-xs mb-1.5 block">{t("common.name")}</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs mb-1.5 block">{t("cls.grade")}</Label><Input type="number" min={1} max={12} value={form.grade} onChange={(e) => setForm({ ...form, grade: +e.target.value })} /></div>
              <div><Label className="text-xs mb-1.5 block">{t("common.amount")}</Label><Input type="number" min={0} value={form.amount} onChange={(e) => setForm({ ...form, amount: +e.target.value })} /></div>
            </div>
            <div><Label className="text-xs mb-1.5 block">{t("fee.dueDate")}</Label><Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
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

export default Fees;
