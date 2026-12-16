"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Shift, PosSale, IrdSyncStatus, ShiftCashEvent } from "@/lib/api/pos/types";
import { retryIrdSync } from "@/lib/api/pos/service";

interface PosReportsProps {
  shifts: Shift[];
  sales: PosSale[];
  irdStatus: IrdSyncStatus;
  cashEvents?: ShiftCashEvent[];
  registers?: { id: string; name: string }[];
}

function formatDuration(start: string, end: string | null): string {
  if (!end) return "In progress";
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h}h ${m}m`;
}

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function PosReports({ shifts, sales, irdStatus, cashEvents = [], registers = [] }: PosReportsProps) {
  const [tab, setTab] = useState("summary");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [registerFilter, setRegisterFilter] = useState("all");
  const [staffFilter, setStaffFilter] = useState("all");
  const [retrying, setRetrying] = useState(false);

  const staffIds = useMemo(() => Array.from(new Set(shifts.map((s) => s.staffId))), [shifts]);
  const registerIds = useMemo(() => Array.from(new Set(shifts.map((s) => s.registerId))), [shifts]);

  const filteredShifts = useMemo(() => {
    return shifts.filter((s) => {
      if (dateFrom && new Date(s.startTime) < new Date(dateFrom)) return false;
      if (dateTo && new Date(s.startTime) > new Date(dateTo + "T23:59:59")) return false;
      if (registerFilter !== "all" && s.registerId !== registerFilter) return false;
      if (staffFilter !== "all" && s.staffId !== staffFilter) return false;
      return true;
    });
  }, [shifts, dateFrom, dateTo, registerFilter, staffFilter]);

  const filteredSales = useMemo(() => {
    const shiftIds = new Set(filteredShifts.map((s) => s.id));
    return sales.filter((s) => s.shiftId !== null && shiftIds.has(s.shiftId));
  }, [sales, filteredShifts]);

  const filteredEvents = useMemo(() => {
    const shiftIds = new Set(filteredShifts.map((s) => s.id));
    return cashEvents.filter((e) => shiftIds.has(e.shiftId));
  }, [cashEvents, filteredShifts]);

  const totalSales = filteredSales.reduce(
    (sum, s) => sum + Number(s.taxableAmount) + Number(s.vatAmount) + Number(s.exemptAmount) + Number(s.zeroRatedAmount),
    0,
  );
  const totalVat = filteredSales.reduce((sum, s) => sum + Number(s.vatAmount), 0);
  const closedShifts = filteredShifts.filter((s) => s.status === "closed");
  const totalDiscrepancy = closedShifts.reduce((sum, s) => sum + Number(s.discrepancy ?? 0), 0);

  const registerName = (id: string) => registers.find((r) => r.id === id)?.name ?? id.slice(0, 8);

  function exportCurrentTab() {
    if (tab === "shifts") {
      downloadCsv("shift-report.csv", ["Register", "Staff", "Start", "End", "Duration", "Opening", "Expected", "Counted", "Discrepancy", "Review Status"], closedShifts.map((s) => [
        registerName(s.registerId), s.staffId.slice(0, 8), new Date(s.startTime).toLocaleString(), s.endTime ? new Date(s.endTime).toLocaleString() : "", formatDuration(s.startTime, s.endTime), String(s.openingBalance), String(s.expectedCash ?? ""), String(s.countedCash ?? ""), String(s.discrepancy ?? ""), s.reviewStatus ?? "",
      ]));
    } else if (tab === "cash-log") {
      downloadCsv("cash-movement-log.csv", ["Time", "Shift", "Type", "Amount", "Reason"], filteredEvents.map((e) => [
        new Date(e.timestamp).toLocaleString(), e.shiftId.slice(0, 8), e.type, String(e.amount), e.reason ?? "",
      ]));
    } else if (tab === "staff") {
      const staffMap = new Map<string, { shifts: number; sales: number; mismatches: number; short: number; over: number }>();
      filteredShifts.forEach((s) => {
        const entry = staffMap.get(s.staffId) ?? { shifts: 0, sales: 0, mismatches: 0, short: 0, over: 0 };
        entry.shifts++;
        if (s.discrepancyStatus === "short") { entry.mismatches++; entry.short += Math.abs(Number(s.discrepancy ?? 0)); }
        if (s.discrepancyStatus === "over") { entry.mismatches++; entry.over += Number(s.discrepancy ?? 0); }
        staffMap.set(s.staffId, entry);
      });
      filteredSales.forEach((s) => {
        const shft = shifts.find((sh) => sh.id === s.shiftId);
        if (shft) {
          const entry = staffMap.get(shft.staffId);
          if (entry) entry.sales++;
        }
      });
      downloadCsv("staff-accountability.csv", ["Staff", "Shifts", "Sales", "Mismatches", "Short", "Over"], Array.from(staffMap.entries()).map(([id, d]) => [
        id.slice(0, 8), String(d.shifts), String(d.sales), String(d.mismatches), d.short.toFixed(2), d.over.toFixed(2),
      ]));
    }
    toast.success("Report exported");
  }

  async function handleRetryIrd() {
    setRetrying(true);
    try {
      await retryIrdSync();
      toast.success("IRD sync retry triggered");
    } catch {
      toast.error("Failed to retry IRD sync");
    } finally {
      setRetrying(false);
    }
  }

  // Staff accountability
  const staffData = useMemo(() => {
    const map = new Map<string, { shifts: number; sales: number; salesTotal: number; mismatches: number; short: number; over: number }>();
    filteredShifts.forEach((s) => {
      const entry = map.get(s.staffId) ?? { shifts: 0, sales: 0, salesTotal: 0, mismatches: 0, short: 0, over: 0 };
      entry.shifts++;
      if (s.discrepancyStatus === "short") { entry.mismatches++; entry.short += Math.abs(Number(s.discrepancy ?? 0)); }
      if (s.discrepancyStatus === "over") { entry.mismatches++; entry.over += Number(s.discrepancy ?? 0); }
      map.set(s.staffId, entry);
    });
    filteredSales.forEach((sale) => {
      const shft = shifts.find((sh) => sh.id === sale.shiftId);
      if (shft) {
        const entry = map.get(shft.staffId);
        if (entry) {
          entry.sales++;
          entry.salesTotal += Number(sale.taxableAmount) + Number(sale.vatAmount);
        }
      }
    });
    return Array.from(map.entries());
  }, [filteredShifts, filteredSales, shifts]);

  // Daily cash
  const dailyData = useMemo(() => {
    const map = new Map<string, { totalSales: number; totalCash: number; shifts: number; discrepancy: number }>();
    filteredShifts.forEach((s) => {
      const date = new Date(s.startTime).toLocaleDateString();
      const entry = map.get(date) ?? { totalSales: 0, totalCash: 0, shifts: 0, discrepancy: 0 };
      entry.shifts++;
      entry.discrepancy += Number(s.discrepancy ?? 0);
      map.set(date, entry);
    });
    filteredSales.forEach((sale) => {
      const date = new Date(sale.createdAt).toLocaleDateString();
      const entry = map.get(date);
      if (entry) {
        entry.totalSales += Number(sale.taxableAmount) + Number(sale.vatAmount);
      }
    });
    return Array.from(map.entries());
  }, [filteredShifts, filteredSales]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label className="text-xs">From</Label>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-40 h-9" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">To</Label>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-40 h-9" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Register</Label>
          <Select value={registerFilter} onValueChange={setRegisterFilter}>
            <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Registers</SelectItem>
              {registerIds.map((id) => (
                <SelectItem key={id} value={id}>{registerName(id)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Staff</Label>
          <Select value={staffFilter} onValueChange={setStaffFilter}>
            <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Staff</SelectItem>
              {staffIds.map((id) => (
                <SelectItem key={id} value={id}>{id.slice(0, 8)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={exportCurrentTab}>
          <Download className="size-4 mr-1" /> Export CSV
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="shifts">Shift Reports</TabsTrigger>
          <TabsTrigger value="daily">Daily Cash</TabsTrigger>
          <TabsTrigger value="staff">Staff Accountability</TabsTrigger>
          <TabsTrigger value="cash-log">Cash Movement Log</TabsTrigger>
          <TabsTrigger value="voids">Voids & Refunds</TabsTrigger>
          <TabsTrigger value="ird">IRD Sync</TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Sales</CardTitle></CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">Rs. {totalSales.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">{filteredSales.length} transactions</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total VAT</CardTitle></CardHeader>
              <CardContent><p className="text-2xl font-bold">Rs. {totalVat.toFixed(2)}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Shifts</CardTitle></CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{filteredShifts.length}</p>
                <p className="text-xs text-muted-foreground">{closedShifts.length} closed · {filteredShifts.length - closedShifts.length} open</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Cash Discrepancy</CardTitle></CardHeader>
              <CardContent>
                <p className={`text-2xl font-bold ${totalDiscrepancy >= 0 ? "text-green-600" : "text-destructive"}`}>Rs. {totalDiscrepancy.toFixed(2)}</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="shifts">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Register</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Start</TableHead>
                  <TableHead>End</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead className="text-right">Opening</TableHead>
                  <TableHead className="text-right">Expected</TableHead>
                  <TableHead className="text-right">Counted</TableHead>
                  <TableHead className="text-right">Discrepancy</TableHead>
                  <TableHead>Review</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {closedShifts.length === 0 ? (
                  <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-8">No closed shifts in selected range.</TableCell></TableRow>
                ) : closedShifts.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{registerName(s.registerId)}</TableCell>
                    <TableCell>{s.staffId.slice(0, 8)}</TableCell>
                    <TableCell>{new Date(s.startTime).toLocaleString()}</TableCell>
                    <TableCell>{s.endTime ? new Date(s.endTime).toLocaleString() : "-"}</TableCell>
                    <TableCell>{formatDuration(s.startTime, s.endTime)}</TableCell>
                    <TableCell className="text-right">Rs. {Number(s.openingBalance).toFixed(2)}</TableCell>
                    <TableCell className="text-right">Rs. {Number(s.expectedCash ?? 0).toFixed(2)}</TableCell>
                    <TableCell className="text-right">Rs. {Number(s.countedCash ?? 0).toFixed(2)}</TableCell>
                    <TableCell className={`text-right font-medium ${(s.discrepancy ?? 0) >= 0 ? "text-green-600" : "text-destructive"}`}>
                      Rs. {Number(s.discrepancy ?? 0).toFixed(2)}
                    </TableCell>
                    <TableCell><Badge variant="outline">{s.reviewStatus ?? "-"}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="daily">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Shifts</TableHead>
                  <TableHead className="text-right">Total Sales</TableHead>
                  <TableHead className="text-right">Discrepancy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dailyData.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No data.</TableCell></TableRow>
                ) : dailyData.map(([date, data]) => (
                  <TableRow key={date}>
                    <TableCell className="font-medium">{date}</TableCell>
                    <TableCell className="text-right">{data.shifts}</TableCell>
                    <TableCell className="text-right">Rs. {data.totalSales.toFixed(2)}</TableCell>
                    <TableCell className={`text-right ${data.discrepancy >= 0 ? "text-green-600" : "text-destructive"}`}>
                      Rs. {data.discrepancy.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="staff">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff</TableHead>
                  <TableHead className="text-right">Shifts</TableHead>
                  <TableHead className="text-right">Sales</TableHead>
                  <TableHead className="text-right">Sales Total</TableHead>
                  <TableHead className="text-right">Mismatches</TableHead>
                  <TableHead className="text-right">Total Short</TableHead>
                  <TableHead className="text-right">Total Over</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffData.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No data.</TableCell></TableRow>
                ) : staffData.map(([id, data]) => (
                  <TableRow key={id}>
                    <TableCell className="font-medium">{id.slice(0, 8)}</TableCell>
                    <TableCell className="text-right">{data.shifts}</TableCell>
                    <TableCell className="text-right">{data.sales}</TableCell>
                    <TableCell className="text-right">Rs. {data.salesTotal.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{data.mismatches}</TableCell>
                    <TableCell className="text-right text-destructive">Rs. {data.short.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-green-600">Rs. {data.over.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="cash-log">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Shift</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No cash events.</TableCell></TableRow>
                ) : filteredEvents.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>{new Date(e.timestamp).toLocaleString()}</TableCell>
                    <TableCell>{e.shiftId.slice(0, 8)}</TableCell>
                    <TableCell><Badge variant="outline">{e.type.replace(/_/g, " ")}</Badge></TableCell>
                    <TableCell className="text-right">Rs. {Number(e.amount).toFixed(2)}</TableCell>
                    <TableCell>{e.reason ?? "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="voids">
          <Card>
            <CardHeader><CardTitle className="text-base">Voided Sales</CardTitle></CardHeader>
            <CardContent>
              {filteredSales.filter((s) => s.irdSyncStatus === "not_applicable").length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No voided sales in this range.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bill #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Buyer</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSales.filter((s) => s.irdSyncStatus === "not_applicable").map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-medium">{sale.billNumber ?? sale.id.slice(0, 8)}</TableCell>
                        <TableCell>{new Date(sale.createdAt).toLocaleString()}</TableCell>
                        <TableCell className="text-right">Rs. {Number(sale.taxableAmount).toFixed(2)}</TableCell>
                        <TableCell>{sale.buyerName ?? "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ird">
          <div className="space-y-4">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">IRD Sync Status</CardTitle>
                <Button size="sm" variant="outline" onClick={handleRetryIrd} disabled={retrying}>
                  {retrying ? <Loader2 className="size-4 mr-1 animate-spin" /> : <RefreshCw className="size-4 mr-1" />}
                  Retry Failed
                </Button>
              </CardHeader>
              <CardContent className="flex gap-4">
                <div className="flex items-center gap-2">
                  <Badge variant="default">{irdStatus.synced}</Badge>
                  <span className="text-sm">Synced</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{irdStatus.pending}</Badge>
                  <span className="text-sm">Pending</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="destructive">{irdStatus.failed}</Badge>
                  <span className="text-sm">Failed</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
