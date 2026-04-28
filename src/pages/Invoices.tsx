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
import { Banknote, FileText } from "lucide-react";
import { formatDate, formatSAR } from "@/lib/format";
import { toast } from "sonner";
import type { Invoice, Payment } from "@/types/domain";
import { cn } from "@/lib/utils";

const statusVariant: Record<Invoice["status"], string> = {
  unpaid: "bg-muted text-muted-foreground",
  partial: "bg-warning/15 text-warning",
  paid: "bg-success/15 text-success",
  overdue: "bg-destructive/15 text-destructive",
};

const Invoices = () => {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { invoices, students, fees, addInvoice, addPayment } = useStore();

  const [filter, setFilter] = useState<"all" | Invoice["status"]>("all");
  const [genOpen, setGenOpen] = useState(false);
  const [feeId, setFeeId] = useState<string>(fees[0]?.id ?? "");

  const [payOpen, setPayOpen] = useState(false);
  const [activeInv, setActiveInv] = useState<Invoice | null>(null);
  const [payForm, setPayForm] = useState<Omit<Payment, "id">>({ invoiceId: "", amount: 0, method: "cash", paidAt: new Date().toISOString().slice(0, 10), reference: "" });

  const visible = useMemo(() => {
    let arr = invoices;
    // Parent: only own children
    if (user?.role === "parent" && user.profileId) {
      const ids = students.filter((s) => s.parentId === user.profileId).map((s) => s.id);
      arr = arr.filter((i) => ids.includes(i.studentId));
    }
    if (filter !== "all") arr = arr.filter((i) => i.status === filter);
    return arr;
  }, [invoices, filter, students, user]);

  const generate = () => {
    const fee = fees.find((f) => f.id === feeId);
    if (!fee) return;
    const eligible = students.filter((s) => {
      const cls = useStore.getState().classes.find((c) => c.id === s.classId);
      return cls?.grade === fee.grade;
    });
    let count = 0;
    const existing = useStore.getState().invoices;
    for (const s of eligible) {
      if (existing.some((i) => i.studentId === s.id && i.feeStructureId === fee.id)) continue;
      addInvoice({
        invoiceNo: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}-${count}`,
        studentId: s.id, feeStructureId: fee.id, amount: fee.amount,
        issuedAt: new Date().toISOString().slice(0, 10),
        dueDate: fee.dueDate, status: "unpaid", paidAmount: 0,
      });
      count++;
    }
    setGenOpen(false);
    toast.success(t("inv.generated", { n: count }));
  };

  const openPay = (inv: Invoice) => {
    setActiveInv(inv);
    setPayForm({ invoiceId: inv.id, amount: inv.amount - inv.paidAmount, method: "cash", paidAt: new Date().toISOString().slice(0, 10), reference: "" });
    setPayOpen(true);
  };

  const recordPayment = () => {
    if (!activeInv || payForm.amount <= 0) return;
    addPayment(payForm);
    setPayOpen(false);
    toast.success(t("pay.recorded"));
  };

  const canCollect = user?.role === "admin" || user?.role === "accountant";

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader title={t("inv.title")} description={t("inv.subtitle")}
        actions={canCollect && <Button onClick={() => setGenOpen(true)} className="gap-1.5"><FileText className="h-4 w-4" />{t("inv.generate")}</Button>} />

      <div className="mb-4 max-w-xs">
        <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            <SelectItem value="unpaid">{t("inv.status.unpaid")}</SelectItem>
            <SelectItem value="partial">{t("inv.status.partial")}</SelectItem>
            <SelectItem value="paid">{t("inv.status.paid")}</SelectItem>
            <SelectItem value="overdue">{t("inv.status.overdue")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("inv.no")}</TableHead>
                <TableHead>{t("nav.students")}</TableHead>
                <TableHead>{t("common.amount")}</TableHead>
                <TableHead>{t("inv.paid")}</TableHead>
                <TableHead>{t("inv.balance")}</TableHead>
                <TableHead>{t("inv.due")}</TableHead>
                <TableHead>{t("common.status")}</TableHead>
                {canCollect && <TableHead className="text-end">{t("common.actions")}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 ? (
                <TableRow><TableCell colSpan={canCollect ? 8 : 7} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : visible.map((i) => {
                const std = students.find((s) => s.id === i.studentId);
                const balance = i.amount - i.paidAmount;
                return (
                  <TableRow key={i.id}>
                    <TableCell className="font-mono text-xs">{i.invoiceNo}</TableCell>
                    <TableCell className="font-medium">{std?.fullName}</TableCell>
                    <TableCell className="font-mono tabular-nums">{formatSAR(i.amount, lang)}</TableCell>
                    <TableCell className="font-mono tabular-nums text-success">{formatSAR(i.paidAmount, lang)}</TableCell>
                    <TableCell className={cn("font-mono tabular-nums", balance > 0 && "text-warning font-semibold")}>{formatSAR(balance, lang)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(i.dueDate, lang)}</TableCell>
                    <TableCell>
                      <Badge className={cn("text-[10px] border-transparent", statusVariant[i.status])}>{t(`inv.status.${i.status}`)}</Badge>
                    </TableCell>
                    {canCollect && (
                      <TableCell className="text-end">
                        {i.status !== "paid" && (
                          <Button variant="outline" size="sm" onClick={() => openPay(i)} className="gap-1"><Banknote className="h-3.5 w-3.5" />{t("inv.collect")}</Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={genOpen} onOpenChange={setGenOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{t("inv.generate")}</DialogTitle></DialogHeader>
          <Label className="text-xs mb-1.5 block">{t("nav.fees")}</Label>
          <Select value={feeId} onValueChange={setFeeId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{fees.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setGenOpen(false)}>{t("common.cancel")}</Button>
            <Button onClick={generate}>{t("common.create")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{t("inv.collect")}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div><Label className="text-xs mb-1.5 block">{t("common.amount")}</Label>
              <Input type="number" min={0} max={activeInv ? activeInv.amount - activeInv.paidAmount : undefined}
                value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: +e.target.value })} placeholder={t("pay.amount.placeholder")} />
            </div>
            <div><Label className="text-xs mb-1.5 block">{t("pay.method")}</Label>
              <Select value={payForm.method} onValueChange={(v) => setPayForm({ ...payForm, method: v as Payment["method"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">{t("pay.method.cash")}</SelectItem>
                  <SelectItem value="card">{t("pay.method.card")}</SelectItem>
                  <SelectItem value="bank_transfer">{t("pay.method.bank_transfer")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label className="text-xs mb-1.5 block">{t("common.date")}</Label><Input type="date" value={payForm.paidAt} onChange={(e) => setPayForm({ ...payForm, paidAt: e.target.value })} /></div>
            <div><Label className="text-xs mb-1.5 block">{t("pay.reference")}</Label><Input value={payForm.reference ?? ""} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPayOpen(false)}>{t("common.cancel")}</Button>
            <Button onClick={recordPayment}>{t("common.save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Invoices;
