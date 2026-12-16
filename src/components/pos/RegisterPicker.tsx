"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Monitor, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/api/product/types";
import type { Register, Shift } from "@/lib/api/pos/types";
import { openShiftAction } from "@/lib/api/pos/action";
import { CheckoutInterface } from "./CheckoutInterface";

interface RegisterPickerProps {
  registers: Register[];
  products: Product[];
  registerSessionsEnabled?: boolean;
}

export function RegisterPicker({ registers, products, registerSessionsEnabled = true }: RegisterPickerProps) {
  const [selectedRegister, setSelectedRegister] = useState<Register | null>(null);
  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const [openingBalance, setOpeningBalance] = useState(0);
  const [opening, setOpening] = useState(false);

  if (selectedRegister && (activeShift || !registerSessionsEnabled)) {
    return (
      <CheckoutInterface
        products={products}
        register={selectedRegister}
        shift={activeShift}
      />
    );
  }

  if (selectedRegister) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Open Shift — {selectedRegister.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="openingBalance">Opening Cash Balance (Rs.)</Label>
              <Input
                id="openingBalance"
                type="number"
                value={openingBalance || ""}
                onChange={(e) => setOpeningBalance(parseFloat(e.target.value) || 0)}
                min={0}
                step={0.01}
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setSelectedRegister(null)}>
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={opening}
                onClick={async () => {
                  setOpening(true);
                  try {
                    const result = await openShiftAction({
                      registerId: selectedRegister.id,
                      openingBalance,
                    });
                    if (result?.serverError) {
                      toast.error(result.serverError);
                      return;
                    }
                    if (result?.data?.shift) {
                      setActiveShift(result.data.shift);
                      toast.success("Shift opened");
                    }
                  } catch (err: any) {
                    toast.error(err.message ?? "Failed to open shift");
                  } finally {
                    setOpening(false);
                  }
                }}
              >
                {opening && <Loader2 className="size-4 mr-2 animate-spin" />}
                Open Shift
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-full p-8">
      <div className="w-full max-w-2xl space-y-6">
        <h2 className="text-xl font-semibold text-center">Select a Register</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {registers.map((register) => (
            <Card
              key={register.id}
              className="cursor-pointer hover:border-primary transition-colors"
              onClick={() => setSelectedRegister(register)}
            >
              <CardHeader className="flex-row items-center gap-3 space-y-0">
                <Monitor className="size-5 text-muted-foreground" />
                <CardTitle className="text-base">{register.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {register.paymentMethods.length > 0
                    ? register.paymentMethods.join(", ")
                    : "No payment methods"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
