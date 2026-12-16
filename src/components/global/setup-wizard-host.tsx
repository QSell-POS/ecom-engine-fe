"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CommerceSetupWizard,
  InventorySetupWizard,
  PosSetupWizard,
} from "./guided-setup-wizard";

const STORAGE_KEYS: Record<string, string> = {
  commerce: "commerce-setup-completed",
  pos: "pos-setup-completed",
  inventory: "inventory-setup-completed",
};

/**
 * Shows the first-run setup for each activated app once. A wizard is only
 * rendered after the browser has checked localStorage, so the server render
 * never flashes a dialog at returning users.
 */
export function SetupWizardHost({ apps }: { apps: string[] }) {
  const [active, setActive] = useState<string | null>(null);

  const pick = useCallback(() => {
    try {
      const next = apps.find((app) => STORAGE_KEYS[app] && localStorage.getItem(STORAGE_KEYS[app]) !== "completed");
      setActive(next ?? null);
    } catch {
      setActive(null);
    }
  }, [apps]);

  useEffect(() => {
    // Deferred so localStorage is read after hydration rather than during render.
    const timer = setTimeout(pick, 0);
    return () => clearTimeout(timer);
  }, [pick]);

  const props = { onFinished: pick };

  return (
    <>
      <CommerceSetupWizard {...props} enabled={active === "commerce"} />
      <PosSetupWizard {...props} enabled={active === "pos"} />
      <InventorySetupWizard {...props} enabled={active === "inventory"} />
    </>
  );
}
