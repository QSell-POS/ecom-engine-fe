"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Search } from "lucide-react";
import type { PosSale } from "@/lib/api/pos/types";

interface SalesHistoryProps {
  sales: PosSale[];
}

export function SalesHistory({ sales }: SalesHistoryProps) {
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    return sales.filter((sale) => {
      if (search) {
        const q = search.toLowerCase();
        const matchBill = sale.billNumber?.toLowerCase().includes(q);
        const matchCustomer = sale.buyerName?.toLowerCase().includes(q);
        if (!matchBill && !matchCustomer) return false;
      }
      if (statusFilter !== "all") {
        if (statusFilter === "voided" && !sale.voidedAt) return false;
        if (statusFilter === "completed" && sale.voidedAt) return false;
      }
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (new Date(sale.createdAt) < from) return false;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (new Date(sale.createdAt) > to) return false;
      }
      return true;
    });
  }, [sales, search, dateFrom, dateTo, statusFilter]);

  function exportCsv() {
    const header = "Bill #,Date,Taxable,VAT,Total,Status,Customer\n";
    const rows = filtered.map((s) => {
      const total = Number(s.taxableAmount) + Number(s.vatAmount) + Number(s.exemptAmount) + Number(s.zeroRatedAmount);
      return `${s.billNumber ?? ""},${new Date(s.createdAt).toLocaleDateString()},${Number(s.taxableAmount).toFixed(2)},${Number(s.vatAmount).toFixed(2)},${total.toFixed(2)},${s.voidedAt ? "Voided" : "Completed"},${s.buyerName ?? ""}`;
    });
    const blob = new Blob([header + rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sales-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search bill # or customer..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-36" />
        <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-36" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="voided">Voided</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="size-4 mr-1" /> CSV
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            {sales.length === 0 ? "No sales recorded yet." : "No sales match the filters."}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bill #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Taxable</TableHead>
                <TableHead className="text-right">VAT</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>IRD</TableHead>
                <TableHead>Customer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((sale) => {
                const total = Number(sale.taxableAmount) + Number(sale.vatAmount) + Number(sale.exemptAmount) + Number(sale.zeroRatedAmount);
                const isVoided = !!sale.voidedAt;
                return (
                  <TableRow key={sale.id} className={isVoided ? "opacity-60" : ""}>
                    <TableCell>
                      <Link href={`/pos/sales/${sale.id}`} className="font-medium hover:underline">
                        {sale.billNumber ?? sale.id.slice(0, 8)}
                      </Link>
                    </TableCell>
                    <TableCell>{new Date(sale.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">Rs. {Number(sale.taxableAmount).toFixed(2)}</TableCell>
                    <TableCell className="text-right">Rs. {Number(sale.vatAmount).toFixed(2)}</TableCell>
                    <TableCell className="text-right font-medium">Rs. {total.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={isVoided ? "destructive" : "default"}>
                        {isVoided ? "Voided" : "Completed"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={sale.irdSyncStatus === "synced" ? "default" : "outline"}>
                        {sale.irdSyncStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>{sale.buyerName ?? "-"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
