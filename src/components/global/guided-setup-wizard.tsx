"use client";

import { useState, useCallback } from "react";
import { CheckIcon, ChevronRightIcon, SkipForwardIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface WizardStep {
  id: string;
  title: string;
  description: string;
  optional?: boolean;
  content: React.ReactNode;
}

interface GuidedSetupWizardProps {
  title: string;
  description: string;
  steps: WizardStep[];
  storageKey: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

export function GuidedSetupWizard({
  title,
  description,
  steps,
  storageKey,
  open,
  onOpenChange,
  onComplete,
}: GuidedSetupWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());

  const isLastStep = currentStep === steps.length - 1;

  const markComplete = useCallback(() => {
    setCompletedSteps((prev) => new Set(prev).add(steps[currentStep].id));
    if (isLastStep) {
      try {
        localStorage.setItem(storageKey, "completed");
      } catch {}
      onComplete?.();
      onOpenChange(false);
    } else {
      setCurrentStep((s) => s + 1);
    }
  }, [currentStep, steps, isLastStep, storageKey, onComplete, onOpenChange]);

  const skipStep = useCallback(() => {
    if (isLastStep) {
      try {
        localStorage.setItem(storageKey, "completed");
      } catch {}
      onComplete?.();
      onOpenChange(false);
    } else {
      setCurrentStep((s) => s + 1);
    }
  }, [isLastStep, storageKey, onComplete, onOpenChange]);

  const skipAll = useCallback(() => {
    try {
      localStorage.setItem(storageKey, "completed");
    } catch {}
    onOpenChange(false);
  }, [storageKey, onOpenChange]);

  const step = steps[currentStep];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-1 py-2">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-1">
              <div
                className={`flex size-6 items-center justify-center rounded-full text-xs font-medium ${
                  completedSteps.has(s.id)
                    ? "bg-primary text-primary-foreground"
                    : i === currentStep
                      ? "border-2 border-primary text-primary"
                      : "border border-muted-foreground/30 text-muted-foreground"
                }`}
              >
                {completedSteps.has(s.id) ? <CheckIcon className="size-3" /> : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`h-0.5 w-6 ${
                    completedSteps.has(s.id) ? "bg-primary" : "bg-muted-foreground/20"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">{step.title}</CardTitle>
              {step.optional && (
                <span className="text-xs text-muted-foreground">Optional</span>
              )}
            </div>
            <CardDescription>{step.description}</CardDescription>
          </CardHeader>
          <CardContent>{step.content}</CardContent>
        </Card>

        <div className="flex items-center justify-between pt-2">
          <Button variant="ghost" size="sm" onClick={skipAll}>
            Skip setup
          </Button>
          <div className="flex gap-2">
            {step.optional && (
              <Button variant="outline" size="sm" onClick={skipStep}>
                <SkipForwardIcon className="mr-1 size-3" />
                Skip
              </Button>
            )}
            <Button size="sm" onClick={markComplete}>
              {isLastStep ? "Finish" : "Continue"}
              {!isLastStep && <ChevronRightIcon className="ml-1 size-3" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function useSetupWizard(storageKey: string) {
  const [open, setOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(storageKey) !== "completed";
    } catch {
      return false;
    }
  });

  return { open, setOpen };
}

type LauncherWizardProps = { enabled?: boolean; onFinished?: () => void };

export function PosSetupWizard({ enabled = true, onFinished }: LauncherWizardProps = {}) {
  const { open, setOpen } = useSetupWizard("pos-setup-completed");
  const close = (next: boolean) => {
    setOpen(next);
    if (!next) onFinished?.();
  };

  const steps: WizardStep[] = [
    {
      id: "register",
      title: "Create your first register",
      description: "A register is a point-of-sale terminal where you process sales.",
      content: (
        <p className="text-sm text-muted-foreground">
          Go to Settings &rarr; Registers to create a register. Give it a name like
          &quot;Counter 1&quot; and choose the payment methods you accept.
        </p>
      ),
    },
    {
      id: "payment-methods",
      title: "Set up payment methods",
      description: "Choose which payment methods your business accepts.",
      optional: true,
      content: (
        <p className="text-sm text-muted-foreground">
          Cash is enabled by default. You can add card, digital wallets, and other methods
          in Settings &rarr; Payment Methods.
        </p>
      ),
    },
    {
      id: "products",
      title: "Add your products",
      description: "Products you add are shared across all your apps.",
      optional: true,
      content: (
        <p className="text-sm text-muted-foreground">
          Go to Products to add items you sell. Each product needs a name and price.
          You can add barcodes, images, and categories later.
        </p>
      ),
    },
  ];

  return (
    <GuidedSetupWizard
      title="Welcome to POS"
      description="Let's get you set up to start selling. This takes about 2 minutes."
      steps={steps}
      storageKey="pos-setup-completed"
      open={open && enabled}
      onOpenChange={close}
    />
  );
}

export function CommerceSetupWizard({ enabled = true, onFinished }: LauncherWizardProps = {}) {
  const { open, setOpen } = useSetupWizard("commerce-setup-completed");
  const close = (next: boolean) => {
    setOpen(next);
    if (!next) onFinished?.();
  };

  const steps: WizardStep[] = [
    {
      id: "store-profile",
      title: "Set up your store",
      description: "Add your business name, logo, and contact details.",
      content: (
        <p className="text-sm text-muted-foreground">
          Go to Settings &rarr; Store to add your business name, address, and logo.
          This information appears on your storefront and receipts.
        </p>
      ),
    },
    {
      id: "products",
      title: "Add products",
      description: "List the items you want to sell online.",
      content: (
        <p className="text-sm text-muted-foreground">
          Go to Products to add items. Set prices, descriptions, and images
          for your online store.
        </p>
      ),
    },
    {
      id: "payments",
      title: "Configure online payments",
      description: "Connect your payment gateway to accept online orders.",
      optional: true,
      content: (
        <p className="text-sm text-muted-foreground">
          Go to Settings &rarr; Payments to set up eSewa, Khalti, or other gateways.
          You can also enable Cash on Delivery.
        </p>
      ),
    },
  ];

  return (
    <GuidedSetupWizard
      title="Welcome to Commerce"
      description="Let's get your online store ready. This takes about 3 minutes."
      steps={steps}
      storageKey="commerce-setup-completed"
      open={open && enabled}
      onOpenChange={close}
    />
  );
}

export function InventorySetupWizard({ enabled = true, onFinished }: LauncherWizardProps = {}) {
  const { open, setOpen } = useSetupWizard("inventory-setup-completed");
  const close = (next: boolean) => {
    setOpen(next);
    if (!next) onFinished?.();
  };

  const steps: WizardStep[] = [
    {
      id: "warehouse",
      title: "Set up your warehouse",
      description: "A default warehouse has been created. You can rename it or add more.",
      optional: true,
      content: (
        <p className="text-sm text-muted-foreground">
          Your stock is already tracked in the default warehouse. If you have multiple
          locations, you can add more warehouses in Settings.
        </p>
      ),
    },
    {
      id: "tracking",
      title: "Choose tracking level",
      description: "Decide if you need batch numbers, serial numbers, or expiry dates.",
      optional: true,
      content: (
        <p className="text-sm text-muted-foreground">
          Basic stock tracking is on by default. You can enable batch, serial, or
          expiry tracking per product when needed.
        </p>
      ),
    },
    {
      id: "opening-stock",
      title: "Enter opening stock",
      description: "Record your current stock levels to get started.",
      content: (
        <p className="text-sm text-muted-foreground">
          Go to Products and use the stock adjustment feature to enter your
          current quantities. This creates a traceable opening balance.
        </p>
      ),
    },
  ];

  return (
    <GuidedSetupWizard
      title="Inventory is now active"
      description="Your products and stock history are already connected. Here's what's new."
      steps={steps}
      storageKey="inventory-setup-completed"
      open={open && enabled}
      onOpenChange={close}
    />
  );
}
