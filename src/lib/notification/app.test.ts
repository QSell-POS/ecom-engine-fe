import { describe, expect, it } from "vitest";
import { notificationAppKey, notificationAppLabel, notificationHref } from "./app";

describe("notification grouping by app", () => {
  it("groups order notifications under Commerce", () => {
    expect(notificationAppKey("order")).toBe("commerce");
    expect(notificationAppLabel("order")).toBe("Commerce");
  });

  it("groups POS documents under POS", () => {
    for (const type of ["pos_sale", "shift", "credit_note", "purchase"]) {
      expect(notificationAppKey(type)).toBe("pos");
    }
  });

  it("groups inventory and CRM source documents under their own apps", () => {
    expect(notificationAppKey("inventory")).toBe("inventory");
    expect(notificationAppKey("product")).toBe("inventory");
    expect(notificationAppKey("contact")).toBe("crm");
    expect(notificationAppKey("customer")).toBe("crm");
  });

  it("falls back to the event type namespace when source document type is absent", () => {
    expect(notificationAppKey(null, "pos.sale.completed")).toBe("pos");
    expect(notificationAppKey(null, "order.created")).toBe("commerce");
    expect(notificationAppKey(null, "unknown")).toBe("other");
  });

  it("maps notification links to real routes", () => {
    expect(notificationHref("pos_sale", "s1")).toBe("/pos/sales/s1");
    expect(notificationHref("shift", "sh1")).toBe("/pos/shift/sh1");
    expect(notificationHref("order", "o1")).toBe("/orders?open=o1");
    expect(notificationHref("credit_note", "c1")).toBe("/pos/sales/returns");
    expect(notificationHref("purchase", "p1")).toBe("/pos/purchases");
    expect(notificationHref("order", null)).toBeNull();
  });
});
