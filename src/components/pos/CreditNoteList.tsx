"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface CreditNote {
  id: string;
  creditNoteNumber?: string;
  originalBillNumber?: string;
  amount: number;
  settlementType: string;
  reason?: string;
  createdAt: string;
}

interface CreditNoteListProps {
  creditNotes: CreditNote[];
}

export function CreditNoteList({ creditNotes }: CreditNoteListProps) {
  if (creditNotes.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No credit notes issued yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Credit Notes</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>CN #</TableHead>
              <TableHead>Original Bill</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Settlement</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {creditNotes.map((cn) => (
              <TableRow key={cn.id}>
                <TableCell className="font-medium">{cn.creditNoteNumber ?? cn.id.slice(0, 8)}</TableCell>
                <TableCell>{cn.originalBillNumber ?? "-"}</TableCell>
                <TableCell className="text-right">Rs. {Number(cn.amount).toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant="outline">{cn.settlementType.replace(/_/g, " ")}</Badge>
                </TableCell>
                <TableCell className="max-w-[200px] truncate">{cn.reason ?? "-"}</TableCell>
                <TableCell>{new Date(cn.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
