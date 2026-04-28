import { useStore } from "@/store/useStore";
import { useI18n } from "@/i18n";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatSAR } from "@/lib/format";

const Payments = () => {
  const { t, lang } = useI18n();
  const { payments, invoices, students } = useStore();
  const sorted = [...payments].sort((a, b) => b.paidAt.localeCompare(a.paidAt));

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <PageHeader title={t("pay.title")} description={t("pay.subtitle")} />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("common.date")}</TableHead>
                <TableHead>{t("inv.no")}</TableHead>
                <TableHead>{t("nav.students")}</TableHead>
                <TableHead>{t("common.amount")}</TableHead>
                <TableHead>{t("pay.method")}</TableHead>
                <TableHead>{t("pay.reference")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-10">{t("common.empty")}</TableCell></TableRow>
              ) : sorted.map((p) => {
                const inv = invoices.find((i) => i.id === p.invoiceId);
                const std = students.find((s) => s.id === inv?.studentId);
                return (
                  <TableRow key={p.id}>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(p.paidAt, lang)}</TableCell>
                    <TableCell className="font-mono text-xs">{inv?.invoiceNo}</TableCell>
                    <TableCell className="font-medium">{std?.fullName ?? "—"}</TableCell>
                    <TableCell className="font-mono tabular-nums text-success">{formatSAR(p.amount, lang)}</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px]">{t(`pay.method.${p.method}`)}</Badge></TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">{p.reference}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Payments;
