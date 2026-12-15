"use client";

import type { Register } from "@/lib/api/pos/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Monitor } from "lucide-react";

export function RegistersList({ registers }: { registers: Register[] }) {
  if (registers.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No registers configured yet. Create one to start using POS.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {registers.map((register) => (
        <Card key={register.id}>
          <CardHeader className="flex-row items-center gap-3 space-y-0">
            <Monitor className="size-5 text-muted-foreground" />
            <CardTitle className="text-base">{register.name}</CardTitle>
            <Badge variant={register.isActive ? "default" : "secondary"} className="ml-auto">
              {register.isActive ? "Active" : "Inactive"}
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Payment methods: {register.paymentMethods.length > 0 ? register.paymentMethods.join(", ") : "None configured"}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
