"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Monitor, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Register } from "@/lib/api/pos/types";
import { createRegisterAction } from "@/lib/api/pos/action";

interface RegistersSettingsProps {
  registers: Register[];
}

export function RegistersSettings({ registers: initialRegisters }: RegistersSettingsProps) {
  const [registers, setRegisters] = useState(initialRegisters);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreate() {
    if (!name || !warehouseId) {
      toast.error("Name and warehouse ID are required");
      return;
    }
    setCreating(true);
    try {
      const result = await createRegisterAction({ name, warehouseId });
      if (result?.serverError) {
        toast.error(result.serverError);
        return;
      }
      if (result?.data?.register) {
        setRegisters((prev) => [...prev, result.data!.register]);
        toast.success("Register created");
        setCreateOpen(false);
        setName("");
        setWarehouseId("");
      }
    } catch (err: any) {
      toast.error(err.message ?? "Failed to create register");
    } finally {
      setCreating(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Registers</CardTitle>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="size-4 mr-1" /> Add Register
        </Button>
      </CardHeader>
      <CardContent>
        {registers.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No registers configured. Create one to start using POS.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {registers.map((register) => (
              <div key={register.id} className="flex items-center gap-3 rounded-md border p-3">
                <Monitor className="size-4 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{register.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {register.paymentMethods.length > 0
                      ? register.paymentMethods.join(", ")
                      : "No payment methods"}
                  </p>
                </div>
                <Badge variant={register.isActive ? "default" : "secondary"}>
                  {register.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Register</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Counter 1" autoFocus />
            </div>
            <div className="space-y-2">
              <Label>Warehouse ID</Label>
              <Input value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} placeholder="Enter warehouse ID..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating && <Loader2 className="size-4 mr-2 animate-spin" />}
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
