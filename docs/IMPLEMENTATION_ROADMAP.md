# EcomEngine — Implementation Roadmap

# PROJECT IMPLEMENTATION TRACKER

**Project:** EcomEngine — Multi-App Business Ecosystem (Commerce, POS, Inventory, CRM)

**Source Vision:** `BusinessEngine — Product Vision.md`

**Source Architecture:** `ARCHITECTURE_PLAN.md`

**Last Reviewed:** 2026-12-16

## Overall Progress

- Total phases: 6
- Completed phases: 2
- Total modules: 39
- Completed modules: 25
- Total tasks: 136
- Completed tasks: 78
- Blocked tasks: 0
- Remaining tasks: 58

## Phase Progress

| Phase | Total Tasks | Completed | Remaining | Status |
|---|---:|---:|---:|---|
| Phase 01 — Shared Foundation | 27 | 27 | 0 | ✅ Complete |
| Phase 02 — POS (Backend + Frontend) | 33 | 33 | 0 | ✅ Complete |
| Phase 03 — Commerce Evolution (Backend + Frontend) & App Shell | 19 | 18 | 1 | 🔧 In Progress |
| Phase 04 — Cross-App Integration & Launch Readiness | 14 | 0 | 14 | Not Started |
| Phase 05 — Advanced Inventory (Vision Phase 2, Backend + Frontend) | 21 | 0 | 21 | Not Started |
| Phase 06 — Advanced CRM (Vision Phase 3, Backend + Frontend) | 22 | 0 | 22 | Not Started |

---

## Dependency Graph

```
Phase 01: Shared Foundation ✅
├── 01.1 Contact Model
├── 01.2 Product Variants
├── 01.3 Inventory Evolution (depends on 01.2)
├── 01.4 Finance Module (depends on 01.1)
├── 01.5 Subscription Evolution
├── 01.6 Feature Toggles (depends on 01.5)
├── 01.7 RBAC Evolution
├── 01.8 Notification Infrastructure
└── 01.9 Event System Evolution
         ↓
Phase 02: POS Backend + Frontend (depends on 01.1–01.9) ✅
├── 02.1 Register & Shift (BE)
├── 02.2 POS Sale & Checkout (BE, depends on 02.1)
├── 02.3 Sales Return & Credit Notes (BE, depends on 02.2)
├── 02.4 Simple Purchase & Purchase Return (BE, depends on 02.1)
├── 02.5 IRD/CBMS Billing (BE, depends on 02.2, 02.3)
├── 02.6 POS Reports (BE, depends on 02.1–02.5)
├── 02.7 POS App Shell (FE, depends on 02.1)
├── 02.8 Checkout Interface (FE, depends on 02.2, 02.7)
├── 02.9 Shift Management UI (FE, depends on 02.1, 02.7)
├── 02.10 Returns & Purchase UI (FE, depends on 02.3, 02.4, 02.8)
└── 02.11 POS Reports & Settings UI (FE, depends on 02.6, 02.7)
         ↓
Phase 03: Commerce Evolution + App Shell (depends on Phase 01, parallel with Phase 02) 🔧 (18/19 tasks complete)
├── 03.1 Order Evolution (BE)
├── 03.2 Stock Reservation for Commerce (BE)
├── 03.3 Storefront Variant Support (BE)
├── 03.4 App Launcher & Marketplace (FE)
├── 03.5 Commerce Dashboard Evolution (FE, depends on 03.1–03.3)
├── 03.6 Global Shared Components (FE)
└── 03.7 Superadmin Evolution (FE)
         ↓
Phase 04: Cross-App Integration & Launch (depends on Phases 02, 03)
├── 04.1 Cross-App Workflow Testing
├── 04.2 Acceptance Criteria Verification
└── 04.3 Hardening
         ↓
Phase 05: Advanced Inventory — Vision Phase 2 (depends on Phase 04)
├── 05.1 Multi-Warehouse (BE)
├── 05.2 Batch, Serial, Expiry Tracking (BE)
├── 05.3 Removal Strategies & Costing (BE)
├── 05.4 Full Purchasing (BE)
├── 05.5 Inventory App Frontend (FE)
└── 05.6 POS Enhancement for Tracked Products (BE + FE)
         ↓
Phase 06: Advanced CRM — Vision Phase 3 (depends on Phase 04)
├── 06.1 CRM Backend
├── 06.2 CRM Frontend
└── 06.3 CRM Integration Testing
```

---

# PHASE 01 — SHARED FOUNDATION

Progress: 27/27 completed

This phase builds the common data layer that POS, Commerce, Inventory, and CRM all depend on. No user-facing features are delivered — only entities, services, migrations, and tests.

---

## Module 01.1 — Unified Contact Model

**Vision Reference:** §08.1, §06.3, §08.7
**Architecture Reference:** §3 Contact module, Decision 3

- [x] TASK-CON-001 — Create Contact entity and migration
  - **Objective:** Create the shared `Contact` entity that replaces per-app customer/supplier databases.
  - **Business Context:** Vision golden rule #2: one contact record per person/company reused by every app. REQ-CON-001.
  - **Dependencies:** None (first task).
  - **Backend Work:**
    - [x] Create `contact.entity.ts` with fields: name, businessName, phone (unique within org, normalized), email, type (person/business), roles[] (customer/supplier/lead as array), tags, notes, assignedOwner, communicationPreferences (JSONB), marketingConsent, creditLimit (nullable decimal), isActive.
    - [x] Create tenant migration: `CREATE TABLE contacts (...)` with indexes on phone, email, roles.
    - [x] Follow `base.entity.ts` pattern (UUID PK, createdAt, updatedAt).
  - **Database Work:** New table `contacts` in tenant schema. Index on `(phone)`, `(email)`, `(roles)` using GIN for array.
  - **Security:** Tenant isolation via schema-per-tenant (existing pattern).
  - **Testing:** Unit test entity creation; integration test migration runs on existing tenant schemas.
  - **Acceptance Criteria:** Contact entity exists, migration applies to existing tenants without error, existing data is untouched.
  - **Estimated Complexity:** Small

- [x] TASK-CON-002 — Create CustomerProfile and SupplierProfile entities
  - **Objective:** Bridge entities linking Contact to existing Customer and adding supplier-specific data.
  - **Business Context:** Existing Customer entity has 6 FK relations (orders, carts, reviews, wishlists, addresses, billingInfos). We cannot break those. REQ-CON-002.
  - **Dependencies:** TASK-CON-001.
  - **Backend Work:**
    - [x] Create `customer-profile.entity.ts`: FK to Contact, FK to existing Customer (bridge), storefront auth fields (password, isEmailVerified, lastLoginAt).
    - [x] Create `supplier-profile.entity.ts`: FK to Contact, companyName, pan, paymentTerms, leadTime, bankDetails.
    - [x] Add `contactId` (nullable UUID FK) column to existing `Customer` entity.
    - [x] Create tenant migrations for both tables and the ALTER on customers.
  - **Database Work:** New tables `customer_profiles`, `supplier_profiles`. ALTER `customers` ADD `contact_id`.
  - **Testing:** Verify existing Customer relations (orders, carts, etc.) still work after migration.
  - **Acceptance Criteria:** Bridge entities exist. Existing Customer queries and storefront auth continue to function.
  - **Estimated Complexity:** Medium

- [x] TASK-CON-003 — Migrate existing customers to Contact model
  - **Objective:** Create Contact records from existing Customer data and link them back.
  - **Business Context:** Zero data loss requirement. REQ-CON-003.
  - **Dependencies:** TASK-CON-002.
  - **Backend Work:**
    - [x] Write a data migration script: `INSERT INTO contacts (...) SELECT ... FROM customers`.
    - [x] Set `customer.contactId` for every existing customer.
    - [x] Create `customer_profiles` entries linking contacts back to customers.
    - [x] Run in a transaction; rollback on any error.
  - **Testing:** Verify every existing customer has a corresponding contact. Verify existing Customer FK relations are intact. Verify counts match.
  - **Acceptance Criteria:** All existing customers have linked contacts. No orphaned records. Existing functionality unaffected.
  - **Estimated Complexity:** Medium

- [x] TASK-CON-004 — Implement Contact service and controller
  - **Objective:** CRUD operations for contacts, used by all apps.
  - **Dependencies:** TASK-CON-003.
  - **Backend Work:**
    - [x] Create `contact.service.ts`: create, findById, findAll (with filters: role, search by name/phone/email), update, softDelete.
    - [x] Quick-create endpoint (phone + name only, for POS §06.3).
    - [x] Full create with all fields (for CRM).
    - [x] Create `contact.controller.ts` with endpoints.
    - [x] Create `contact.module.ts` with exports for other modules.
  - **Security:** Permission check: `contacts:create`, `contacts:view`, `contacts:update`. Sensitive data (creditLimit, communicationPreferences) requires `contacts:view_sensitive`.
  - **Testing:** Unit tests for service. Integration tests for CRUD endpoints.
  - **Acceptance Criteria:** Contacts are creatable from any app context. Quick-create works with minimal fields.
  - **Estimated Complexity:** Medium

- [x] TASK-CON-005 — Implement duplicate detection service
  - **Objective:** Prevent silent duplicate contact creation (Vision §08.1).
  - **Dependencies:** TASK-CON-004.
  - **Backend Work:**
    - [x] Create `contact-duplicate.service.ts`: match by normalized phone (exact), email (exact), fuzzy name + phone prefix.
    - [x] Score candidates and return ranked matches with confidence.
    - [x] Integrate into create flow: if matches found, return them before creating.
    - [x] Implement merge: re-parent all FKs (orders, invoices, ledger entries, addresses) to survivor, soft-delete merged contact, log merge event.
  - **Testing:** Test exact phone match, email match, no-match, merge with order re-parenting.
  - **Acceptance Criteria:** Creating a contact with an existing phone returns a match suggestion. Merge preserves all transaction history.
  - **Estimated Complexity:** Large

---

## Module 01.2 — Product Variants

**Vision Reference:** §04 (Shared catalogue and variants)
**Architecture Reference:** §3 Product module, Decision 2

- [x] TASK-VAR-001 — Create ProductAttribute and ProductAttributeValue entities
  - **Objective:** Define variant attributes (Color, Size, Material, org-defined).
  - **Business Context:** REQ-VAR-001. Products support variants; attributes are defined per product.
  - **Dependencies:** None (can run parallel to 01.1).
  - **Backend Work:**
    - [x] Create `product-attribute.entity.ts`: productId FK, name, position (sort order).
    - [x] Create `product-attribute-value.entity.ts`: attributeId FK, value, position.
    - [x] Create tenant migration for both tables.
  - **Testing:** Entity creation, cascade delete when product is deleted.
  - **Acceptance Criteria:** Attributes and values can be created per product.
  - **Estimated Complexity:** Small

- [x] TASK-VAR-002 — Create ProductVariant entity
  - **Objective:** Per-variant SKU, barcode, price, cost, stock tracking.
  - **Business Context:** REQ-VAR-002. Vision §04: each variant may have unique SKU, barcode, selling price override, cost override, image, weight, dimensions, status, reorderThreshold.
  - **Dependencies:** TASK-VAR-001.
  - **Backend Work:**
    - [x] Create `product-variant.entity.ts`: productId FK, sku (unique within org), barcode (unique within org, nullable), sellingPrice (nullable — inherits parent if null), costPrice (nullable), weight, dimensions (JSONB), image, status (active/archived), reorderThreshold (nullable), attributeValues (M2M to ProductAttributeValue).
    - [x] Create tenant migration.
  - **Database Work:** Unique index on (sku) and (barcode) within tenant schema.
  - **Testing:** Variant creation, SKU/barcode uniqueness enforcement, price inheritance.
  - **Acceptance Criteria:** Variants have independent SKU/barcode/price/stock. Simple products (no variants) continue to work.
  - **Estimated Complexity:** Medium

- [x] TASK-VAR-003 — Evolve Product entity for variant support
  - **Objective:** Add type, app extensions, tracking mode, unit of measure, weighed item fields to Product.
  - **Business Context:** REQ-VAR-003, REQ-VAR-004 (weighed items).
  - **Dependencies:** TASK-VAR-002.
  - **Backend Work:**
    - [x] Add columns via migration: `type` (simple/variable/service, default 'simple'), `posAvailable` (boolean, default true), `posFavourite` (boolean, default false), `storefrontVisible` (boolean — may already exist), `trackingMode` (none/batch/serial, default 'none'), `unitOfMeasure` (piece/kg/g/litre/metre/box, default 'piece'), `isWeighed` (boolean, default false), `pricePerUnit` (decimal, nullable), `weightUnit` (kg/g/lb, nullable).
    - [x] All new columns nullable or with safe defaults so existing products are unaffected.
  - **Testing:** Existing product queries return correct data. New fields default correctly.
  - **Acceptance Criteria:** Existing products automatically become type='simple'. No data loss.
  - **Estimated Complexity:** Medium

- [x] TASK-VAR-004 — Implement variant service
  - **Objective:** CRUD for variants with combination generation and validation.
  - **Dependencies:** TASK-VAR-003.
  - **Backend Work:**
    - [x] Create `variant.service.ts`: createVariant, generateCombinations (preview only — user selects which to create, Vision §04), updateVariant, archiveVariant.
    - [x] Inherit parent values (name, description, price, tax) when variant fields are null.
    - [x] Barcode lookup: variant barcode → variant directly; parent barcode → prompt variant choice.
    - [x] Update `product.service.ts` to include variants in product queries.
  - **Testing:** Combination generation, selective creation, SKU uniqueness, barcode lookup.
  - **Acceptance Criteria:** User previews combinations and selects which to sell. System does not auto-create combinations the business does not sell (Vision §04).
  - **Estimated Complexity:** Medium

---

## Module 01.3 — Inventory Evolution

**Vision Reference:** §05.1–05.5, §05.8
**Architecture Reference:** §3 Inventory module, Decision 2

- [x] TASK-INV-001 — Create Warehouse entity and default warehouse
  - **Objective:** Warehouse entity and default warehouse for all existing data.
  - **Business Context:** REQ-INV-001. Vision §05.10: one default warehouse auto-created so single-location businesses never see this.
  - **Dependencies:** None (can run parallel to 01.1, 01.2).
  - **Backend Work:**
    - [x] Create `warehouse.entity.ts`: name, address (JSONB), isDefault (boolean), isActive (boolean).
    - [x] Create tenant migration: CREATE TABLE warehouses + INSERT default warehouse.
  - **Testing:** Default warehouse exists after migration.
  - **Estimated Complexity:** Small

- [x] TASK-INV-002 — Evolve Inventory, InventoryBatch, InventoryTransaction for variant and warehouse awareness
  - **Objective:** Make existing inventory entities variant-aware and warehouse-ready.
  - **Business Context:** REQ-INV-002. Architecture Decision 2: extend, don't replace.
  - **Dependencies:** TASK-VAR-002, TASK-INV-001.
  - **Backend Work:**
    - [x] ALTER `inventories`: add `warehouseId` (UUID, nullable), `productVariantId` (UUID, nullable). Drop 1:1 unique on productId. Add unique on `(productId, productVariantId, warehouseId)`.
    - [x] ALTER `inventory_batches`: add `warehouseId`, `productVariantId`, `expiryDate` (timestamptz, nullable), `supplierId` (UUID FK to contacts, nullable), `manufacturingDate` (nullable).
    - [x] ALTER `inventory_transactions`: add `warehouseId`, `productVariantId`, `batchNumber` (varchar, nullable), `serialNumber` (varchar, nullable), `sourceWarehouseId` (nullable), `destinationWarehouseId` (nullable).
    - [x] Add new transaction types: `transfer_out`, `transfer_in`, `opening_stock`, `expired`, `scrap`.
    - [x] Data migration: set warehouseId = default warehouse for all existing records.
  - **Database Work:** Multiple ALTERs, new enum values, data migration in transaction.
  - **Testing:** Existing inventory queries still work. Existing transactions still display correctly. New fields default to null.
  - **Acceptance Criteria:** All existing inventory data has warehouseId set. Existing inventory operations still function.
  - **Estimated Complexity:** Large

- [x] TASK-INV-003 — Update inventory service for variant-aware operations
  - **Objective:** All inventory operations work with product + variant + warehouse tuple.
  - **Dependencies:** TASK-INV-002.
  - **Backend Work:**
    - [x] Update `inventory.service.ts`: all stock operations accept optional `productVariantId` and `warehouseId`.
    - [x] Stock lookup by (productId, productVariantId, warehouseId).
    - [x] Quantity concepts: onHand, reserved, available (onHand - reserved), incoming.
    - [x] Ensure backward compatibility: productVariantId=null and warehouseId=defaultWarehouse for simple products.
  - **Testing:** Stock operations with and without variants. Stock operations with default warehouse.
  - **Acceptance Criteria:** Existing Commerce stock deduction still works. Variant-level stock tracking works.
  - **Estimated Complexity:** Medium

- [x] TASK-INV-004 — Implement stock reservation service
  - **Objective:** Reserve stock for Commerce orders; prevent overselling (Vision §05.1, §07.3).
  - **Dependencies:** TASK-INV-003.
  - **Backend Work:**
    - [x] Create `reservation.service.ts`: reserve (orderId + itemId → idempotent), release (on cancel/expiry), convertToDeduction (on fulfilment).
    - [x] Prevents negative available (not on-hand). Creates `reserve` and `release` inventory transactions.
    - [x] Idempotent: same orderId+itemId = no-op on retry.
  - **Testing:** Reserve, release, convert. Double-reserve is idempotent. Cannot reserve more than available.
  - **Acceptance Criteria:** Commerce orders reserve stock. Cancelled orders release it. Fulfilled orders convert reservation to deduction.
  - **Estimated Complexity:** Medium

---

## Module 01.4 — Finance Module

**Vision Reference:** §10.1–10.3, §06.4
**Architecture Reference:** §3 Finance module, Decision 4

- [x] TASK-FIN-001 — Create document sequence entity and service
  - **Objective:** Gap-free sequential numbering per document type per fiscal year (Vision §06.7).
  - **Business Context:** REQ-FIN-001. Required for IRD billing (Bikram Sambat fiscal year), invoice numbers, credit/debit note numbers.
  - **Dependencies:** None (can run parallel).
  - **Backend Work:**
    - [x] Create `document-sequence.entity.ts`: documentType (enum: invoice/credit_note/debit_note/purchase_order/receipt), fiscalYear, currentNumber, prefix, format.
    - [x] Create `document-number.service.ts`: getNext (uses SELECT FOR UPDATE to prevent gaps under concurrency), supports BS date conversion.
    - [x] Create tenant migration.
  - **Testing:** Concurrent getNext calls produce sequential numbers with no gaps. BS date conversion works.
  - **Acceptance Criteria:** Sequential, gap-free document numbering across concurrent requests.
  - **Estimated Complexity:** Medium

- [x] TASK-FIN-002 — Create PaymentTransaction entity (generalized payment)
  - **Objective:** Decouple payments from orders (Vision §10, Architecture Decision 4).
  - **Business Context:** REQ-FIN-002. Current Payment.orderId is required; POS needs payments against sales, purchases, store credit, due payments.
  - **Dependencies:** TASK-FIN-001.
  - **Backend Work:**
    - [x] Create `payment-transaction.entity.ts`: referenceType (order/pos_sale/purchase/credit_note/store_credit/due_payment/supplier_payment), referenceId, method (existing PaymentMethod enum + new methods), amount, currency, status (pending/completed/failed/refunded), gatewayTransactionId, rawResponse (JSONB), paidAt, staffId (nullable).
    - [x] Create `payment-allocation.entity.ts`: paymentTransactionId, targetType (invoice/bill/due), targetId, amount.
    - [x] Create `tax-snapshot.entity.ts`: referenceType, referenceId, taxRules (JSONB), taxableAmount, vatAmount, exemptAmount, zeroRatedAmount.
    - [x] Create tenant migrations. Existing `Payment` entity stays for historical orders.
  - **Testing:** Create payment against various reference types. Allocation splits work.
  - **Acceptance Criteria:** Payments can be recorded against any document type, not just orders.
  - **Estimated Complexity:** Medium

- [x] TASK-FIN-003 — Create financial ledger entities (all four)
  - **Objective:** Append-only ledgers for store credit, loyalty, customer due, supplier payable (Vision §10.1).
  - **Business Context:** REQ-FIN-003. Every balance is derived from append-only ledger entries tied to source documents.
  - **Dependencies:** TASK-CON-001 (contacts for FK).
  - **Backend Work:**
    - [x] Create `store-credit-ledger.entity.ts`: contactId, type (earned/spent/adjusted/reversed), amount, sourceDocumentType, sourceDocumentId, reason, staffId, balanceAfter (denormalized cache).
    - [x] Create `loyalty-ledger.entity.ts`: contactId, type (earned/redeemed/adjusted/reversed/expired), points, sourceDocumentType, sourceDocumentId.
    - [x] Create `customer-due-ledger.entity.ts`: contactId, type (charged/paid/adjusted), amount, sourceDocumentType, sourceDocumentId.
    - [x] Create `supplier-payable-ledger.entity.ts`: contactId, type (billed/paid/adjusted), amount, sourceDocumentType, sourceDocumentId.
    - [x] Create tenant migrations for all four tables.
  - **Testing:** Entries are append-only (no UPDATE/DELETE). Balance derivable from SUM.
  - **Acceptance Criteria:** All four ledgers exist and enforce append-only pattern.
  - **Estimated Complexity:** Medium

- [x] TASK-FIN-004 — Implement ledger service
  - **Objective:** Unified service for all ledger operations.
  - **Dependencies:** TASK-FIN-003.
  - **Backend Work:**
    - [x] Create `ledger.service.ts`: recordEntry (for each ledger type), getBalance (SUM of entries for a contact), getStatement (paginated entries for a contact), reconcile (verify balance matches sum of entries).
    - [x] Permission checks on each operation (Vision §10.3).
    - [x] Manual adjustments require reason and staffId (Vision §10.1).
  - **Testing:** Record entries across all ledger types. Balance calculation. Reconciliation check.
  - **Acceptance Criteria:** Balances are always derivable. No direct balance edits. Adjustments logged.
  - **Estimated Complexity:** Medium

- [x] TASK-FIN-005 — Create CreditNote and DebitNote entities
  - **Objective:** First-class financial documents for returns (Vision §06.4).
  - **Business Context:** REQ-FIN-005. A credit note is a financial document; the refund is a separate payment line.
  - **Dependencies:** TASK-FIN-001 (document numbering), TASK-FIN-002 (payment transaction).
  - **Backend Work:**
    - [x] Create `credit-note.entity.ts`: sequentialNumber (from document sequence), originalSaleId, originalSaleReference, contactId, reason, taxableAmount, vatAmount, exemptAmount, zeroRatedAmount, totalAmount, settlementType (refund/store_credit/due_reduction), irdSyncStatus (pending/synced/failed/not_applicable), irdSyncError, irdSyncAttempts, isLocked (true after creation), createdBy.
    - [x] Create `credit-note-item.entity.ts`: creditNoteId, productId, productVariantId, quantity, unitPrice, totalPrice, reason, restockDecision (return_to_stock/not_restockable/damaged_scrap), batchNumber, serialNumber.
    - [x] Create `debit-note.entity.ts`: sequentialNumber, originalPurchaseId, supplierId (FK to Contact), reason, totalAmount, settlementType (reduce_payable/supplier_credit/refund_received), isLocked, createdBy.
    - [x] Create `debit-note-item.entity.ts`: debitNoteId, productId, productVariantId, quantity, costPrice, totalPrice, reason.
    - [x] Create tenant migrations.
  - **Testing:** Credit note creation with sequential numbering. Immutability enforcement. Debit note creation.
  - **Acceptance Criteria:** Credit notes and debit notes are immutable after creation. Sequential numbering is gap-free.
  - **Estimated Complexity:** Medium

- [x] TASK-FIN-006 — Implement credit note and debit note services
  - **Objective:** Lifecycle management for credit/debit notes.
  - **Dependencies:** TASK-FIN-005, TASK-FIN-004 (ledger), TASK-INV-003 (inventory for stock restoration).
  - **Backend Work:**
    - [x] Create `credit-note.service.ts`: create (validates return quantity ≤ sold - prior returns, creates credit note, updates inventory per restock decision, records ledger entry, creates payment transaction for refund if applicable).
    - [x] Create `debit-note.service.ts`: create (validates return quantity ≤ received - prior returns and ≤ stock on hand, creates debit note, reduces stock, records supplier payable ledger entry).
    - [x] Both emit events (CreditNoteIssuedEvent, DebitNoteIssuedEvent).
  - **Testing:** Credit note with refund, with store credit, with due reduction. Debit note reducing payable. Quantity validation edge cases.
  - **Acceptance Criteria:** Returns create proper financial documents. Stock and ledgers update correctly. Original sale is never edited.
  - **Estimated Complexity:** Large

- [x] TASK-FIN-007 — Implement credit limit enforcement service
  - **Objective:** Warn or block credit sales above limit (Vision §10.3, §14).
  - **Dependencies:** TASK-FIN-004, TASK-CON-004.
  - **Backend Work:**
    - [x] Create `credit-limit.service.ts`: checkLimit (contact, saleAmount) → returns {allowed, currentDue, limit, remaining} or throws if blocked.
    - [x] Configurable at org level (global default from feature toggles/settings) and per customer (contact.creditLimit override).
    - [x] Behaviour: warn or block per org config. Override requires permission (`finance:credit_sales`).
  - **Testing:** Below limit, at limit, above limit (warn mode), above limit (block mode), override.
  - **Acceptance Criteria:** Credit sales are checked against limits. Overrides are logged.
  - **Estimated Complexity:** Small

- [x] TASK-FIN-008 — Create finance controller and module
  - **Objective:** REST endpoints for finance operations.
  - **Dependencies:** TASK-FIN-006, TASK-FIN-007.
  - **Backend Work:**
    - [x] Create `finance.controller.ts`: endpoints for ledger balances, statements, credit notes, debit notes, payment transactions.
    - [x] Create `finance.module.ts` exporting services for other modules to consume.
  - **Testing:** API endpoint integration tests.
  - **Acceptance Criteria:** Finance endpoints work. Other modules can import finance services.
  - **Estimated Complexity:** Small

---

## Module 01.5 — Subscription Evolution

**Vision Reference:** §12.1–12.3
**Architecture Reference:** §3 Subscription module, Decision 6

- [x] TASK-SUB-001 — Evolve subscription to per-app model
  - **Objective:** Each app has its own subscription (Vision §12.1).
  - **Business Context:** REQ-SUB-001. Current TenantSubscription is 1-per-tenant. Vision requires 1-per-tenant-per-app.
  - **Dependencies:** None (can run early).
  - **Backend Work:**
    - [x] Add `app` column (enum: commerce/pos/inventory/crm) to `SubscriptionPlan`.
    - [x] Add `app` column to `TenantSubscription`.
    - [x] Change unique constraint from `(tenantId)` to `(tenantId, app)`.
    - [x] Data migration: assign existing subscriptions to `commerce` app.
    - [x] Update EntitlementGuard to check per-app.
  - **Testing:** Existing subscriptions still work (assigned to commerce). New per-app subscriptions can be created.
  - **Acceptance Criteria:** Per-app subscriptions work. Existing billing is unaffected.
  - **Estimated Complexity:** Medium

---

## Module 01.6 — Feature Toggle System

**Vision Reference:** §14, §12.2
**Architecture Reference:** §3 Subscription module

- [x] TASK-TOG-001 — Create feature toggle entity and service
  - **Objective:** Per-organization optional feature configuration (Vision §14).
  - **Business Context:** REQ-TOG-001. Three separate checks: activation + permission + toggle (§12.2).
  - **Dependencies:** TASK-SUB-001.
  - **Backend Work:**
    - [x] Create `feature-toggle.entity.ts`: featureKey (enum), enabled (boolean), level (organization/category/product), overrideValue (JSONB for feature-specific config like credit limit defaults, loyalty rules, return policy settings).
    - [x] Create `feature-toggle.service.ts`: isEnabled (featureKey, context), getConfig, setToggle.
    - [x] Three-check middleware: `activation (subscription) + permission (RBAC) + toggle = all must pass`.
  - **Testing:** Feature on/off. Feature hidden when off (never greyed out). Feature visible when on.
  - **Acceptance Criteria:** Toggles control feature visibility. Turning off hides but preserves data.
  - **Estimated Complexity:** Medium

---

## Module 01.7 — RBAC Evolution

**Vision Reference:** §12.5
**Architecture Reference:** §6

- [x] TASK-RBAC-001 — Add new permission modules and preset roles
  - **Objective:** Add POS, finance, contact, shift, IRD, tracking, warehouse, purchase, CRM permissions per Architecture §6.
  - **Dependencies:** None (can run parallel).
  - **Backend Work:**
    - [x] Add to MODULES per Architecture §6:
      - `pos`: view, sell, discount, override_price, void, hold_recall, manage_register
      - `shifts`: view, open, close, cash_in_out, cash_drop, view_all_shifts, approve_discrepancy
      - `pos_returns`: view, sales_return, purchase_return, refund_to_cash, refund_to_store_credit, return_without_receipt, approve_above_limit
      - `pos_purchases`: view, create, record_payment
      - `finance`: view, credit_notes, debit_notes, ledgers, reports, adjust_store_credit, adjust_loyalty, credit_sales, receive_due_payment, supplier_payment
      - `contacts`: view, create, update, delete, merge, view_sensitive, view_cost
      - `warehouses`: view, manage, transfer, approve_transfer, count, adjust, view_valuation
      - `purchases`: view, create, receive, return, approve
      - `tracking`: assign_batch, assign_serial, sell_expired, change_tracking_mode
      - `crm`: view, manage_leads, manage_pipeline, manage_activities, manage_segments, manage_loyalty_programme
      - `ird`: view_sync, retry_sync, configure
      - `notifications`: view, configure_alerts
    - [x] Create preset roles: `pos_cashier`, `pos_manager` (Architecture §6).
    - [x] Update permission seed data.
  - **Testing:** New permissions are checkable. Preset roles grant correct access.
  - **Acceptance Criteria:** All POS, finance, contact, warehouse, tracking, CRM, and IRD permissions exist. Guards enforce them.
  - **Estimated Complexity:** Small

---

## Module 01.8 — Notification Infrastructure

**Vision Reference:** §06.5b, §13
**Architecture Reference:** §3 Notification module

- [x] TASK-NOT-001 — Create notification and alert rule entities
  - **Objective:** In-app and email notification infrastructure.
  - **Dependencies:** None (can run parallel).
  - **Backend Work:**
    - [x] Create `notification.entity.ts`: recipientId, type, title, body, sourceDocumentType, sourceDocumentId, channel (in_app/email), readAt, createdAt.
    - [x] Create `alert-rule.entity.ts`: type (enum of alert types per Architecture §3: shift_opened, shift_closed, shift_open_too_long, mismatch_above_amount, repeated_mismatches, large_cash_out, excess_voids_refunds, low_stock, expiring_batch, overdue_customer_due, supplier_payable_due, pending_transfer, failed_payment), threshold, channels[], recipientRoles[], enabled.
    - [x] Create tenant migrations.
  - **Testing:** Notification CRUD. Alert rule configuration.
  - **Estimated Complexity:** Small

- [x] TASK-NOT-002 — Implement notification service and alert evaluator
  - **Objective:** Deliver notifications and evaluate alert rules against domain events.
  - **Dependencies:** TASK-NOT-001.
  - **Backend Work:**
    - [x] Create `notification.service.ts`: create, markRead, getForUser (paginated), getUnreadCount.
    - [x] Create `alert-evaluator.service.ts`: listens to domain events (ShiftClosedEvent, LowStockEvent, BatchExpiringEvent, etc.), evaluates against configured AlertRules, triggers notifications.
    - [x] Create `notification.controller.ts`.
    - [x] Create `notification.module.ts`.
  - **Testing:** Event → alert rule → notification pipeline. Email delivery (mock in test).
  - **Acceptance Criteria:** Domain events trigger configured alerts. Users see in-app notifications.
  - **Estimated Complexity:** Medium

---

## Module 01.9 — Event System Evolution

**Vision Reference:** §11 (cross-app workflows)
**Architecture Reference:** §7

- [x] TASK-EVT-001 — Add new event types to packages/events
  - **Objective:** Define events for contact, POS, finance, purchase, inventory, notification domains per Architecture §7.
  - **Dependencies:** None.
  - **Backend Work:**
    - [x] Add contact events: ContactCreatedEvent, ContactUpdatedEvent, ContactMergedEvent.
    - [x] Add POS events: POSSaleCompletedEvent, POSSaleVoidedEvent, POSSaleReturnedEvent, PosShiftOpenedEvent, PosShiftClosedEvent, PosReturnProcessedEvent.
    - [x] Add finance events: CreditNoteIssuedEvent, DebitNoteIssuedEvent, PaymentRecordedEvent, StoreCreditAdjustedEvent, LedgerEntryCreatedEvent.
    - [x] Add purchase events: PurchaseCreatedEvent, PurchaseReceivedEvent, PurchaseCancelledEvent, PurchaseReturnedEvent.
    - [x] Add inventory events: LowStockEvent, StockReservedEvent, StockReservationReleasedEvent, BatchExpiringEvent.
    - [x] Add warehouse events (Phase 2 stubs): TransferDispatchedEvent, TransferReceivedEvent, StockCountCompletedEvent.
    - [x] Add notification event: NotificationCreatedEvent.
  - **Estimated Complexity:** Small

---

# PHASE 02 — POS (BACKEND + FRONTEND)

Progress: 33/33 completed

**Prerequisites:** Phase 01 modules 01.1 through 01.9 must be complete.

Backend and frontend tasks are paired: backend modules are built first within each sub-phase, then their corresponding frontend immediately follows.

---

## Module 02.1 — Register and Shift Management (Backend)

**Vision Reference:** §06.5, §06.5b
**Architecture Reference:** §3 POS module

- [x] TASK-POS-001 — Create Register entity
  - **Objective:** Physical/virtual POS terminal configuration.
  - **Dependencies:** TASK-INV-001 (warehouse for assignment).
  - **Backend Work:**
    - [x] Create `register.entity.ts`: name, warehouseId (assigned warehouse), isActive, paymentMethods[] (JSONB), receiptConfig (JSONB).
    - [x] Create tenant migration.
  - **Estimated Complexity:** Small

- [x] TASK-POS-002 — Create Shift entity and ShiftCashEvent entity
  - **Objective:** Staff sessions with full cash accountability (Vision §06.5b).
  - **Dependencies:** TASK-POS-001.
  - **Backend Work:**
    - [x] Create `shift.entity.ts` with all fields per Architecture §3: registerId, staffId, startTime, endTime, openingBalance, closingBalance, expectedCash (derived), countedCash, discrepancy, discrepancyStatus (matched/over/short), staffReason, reviewStatus (pending_review/accepted/shortage_recorded/written_off/adjusted), reviewedBy, reviewNote, reviewedAt, blindClosing (boolean), previousShiftCarryOver, openingDifference, openingDifferenceReason. Immutable after close.
    - [x] Create `shift-cash-event.entity.ts`: shiftId, type (cash_in/cash_out/cash_drop/cash_refund/opening_float), amount, reason, category, staffId, timestamp, note.
    - [x] Create tenant migrations.
  - **Estimated Complexity:** Medium

- [x] TASK-POS-003 — Implement shift service (open/close, expected cash)
  - **Objective:** Open/close shift workflow with cash accountability math.
  - **Dependencies:** TASK-POS-002.
  - **Backend Work:**
    - [x] Create `shift.service.ts`: openShift (validate one open per register, record opening balance, compare to previous carry-over, record opening difference), closeShift (record counted cash, calculate expected cash = opening + cash sales + cash due payments + cash-in - cash refunds - cash supplier payments - cash-out - cash drops, calculate discrepancy, require reason if mismatch, mark immutable).
    - [x] Expected cash calculation must be reproducible on demand by summing all entries.
    - [x] Blind closing toggle: hides expected cash from staff during counting.
    - [x] Emit ShiftOpenedEvent and ShiftClosedEvent.
  - **Testing:** Open, cash events, close with match. Close with mismatch and reason. Blind closing. Carry-over from previous shift.
  - **Acceptance Criteria:** Expected cash always equals sum of ledger entries. Mismatched shift requires reason. Closed shift is immutable.
  - **Estimated Complexity:** Large

- [x] TASK-POS-004 — Implement shift review service (owner workflow)
  - **Objective:** Owner/manager reviews mismatched shifts (Vision §06.5b).
  - **Dependencies:** TASK-POS-003.
  - **Backend Work:**
    - [x] Create `shift-review.service.ts`: accept (with reason), recordShortage (staff-responsible), writeOff, postAdjustment.
    - [x] Each decision logged with who decided and when.
    - [x] Self-review prevention (staffId !== reviewerId).
  - **Testing:** Each review action type. Decision log immutability. Permission enforcement.
  - **Acceptance Criteria:** Every mismatch decision is logged. Staff cannot review their own shifts.
  - **Estimated Complexity:** Medium

- [x] TASK-POS-005 — Implement explain-difference service
  - **Objective:** Compute line-by-line breakdown of expected cash and flag likely causes (Vision §06.5b).
  - **Dependencies:** TASK-POS-003.
  - **Backend Work:**
    - [x] Create `explain-difference.service.ts`: given a shiftId, list every entry contributing to expected cash. Flag: cash refunds/returns/credit notes, cancelled bills, cash-out/in/drops, voided items, opening difference.
  - **Testing:** Shift with various cash events. Flagging logic for each cause type.
  - **Acceptance Criteria:** Every entry in expected cash is listed. Likely causes are flagged but system does not assert proof.
  - **Estimated Complexity:** Medium

---

## Module 02.2 — POS Sale and Checkout (Backend)

**Vision Reference:** §06.1, §06.2, §06.3
**Architecture Reference:** §3 POS module, Decision 1

- [x] TASK-POS-006 — Create POSSale entity
  - **Objective:** POS-specific sale metadata wrapping Order (Architecture Decision 1).
  - **Dependencies:** TASK-POS-002, TASK-FIN-001.
  - **Backend Work:**
    - [x] Create `pos-sale.entity.ts`: orderId (FK, channel='pos'), shiftId, registerId, contactId, billNumber (sequential, IRD), billNumberBS, fiscalYear, irdSyncStatus (pending/synced/failed/not_applicable), irdSyncError, irdSyncAttempts, isLocked (true after issue), printCount, taxableAmount, vatAmount, exemptAmount, zeroRatedAmount, buyerName, buyerPan, receiptBarcode.
    - [x] Create tenant migration.
  - **Estimated Complexity:** Small

- [x] TASK-POS-007 — Create HeldCart entity
  - **Objective:** Hold/recall cart during shift (Vision §06.1).
  - **Dependencies:** TASK-POS-002.
  - **Backend Work:**
    - [x] Create `held-cart.entity.ts`: shiftId, registerId, items (JSONB), contactId (nullable), note, heldAt.
    - [x] Create tenant migration.
  - **Estimated Complexity:** Small

- [x] TASK-POS-008 — Implement POS sale service (fast checkout)
  - **Objective:** Complete checkout workflow: product selection → payment → receipt.
  - **Dependencies:** TASK-POS-006, TASK-INV-003 (stock deduction), TASK-FIN-002 (payment transactions), TASK-FIN-004 (ledgers), TASK-FIN-007 (credit limit).
  - **Backend Work:**
    - [x] Create `pos-sale.service.ts`: createSale (wraps Order creation with channel='pos', creates POSSale record, processes split payments via PaymentTransaction, deducts stock via inventory service, updates customer due ledger if credit sale, records loyalty earned, generates sequential bill number, emits POSSaleCompletedEvent).
    - [x] Split payment: validate sum of payment lines = total (or handle credit sale for remainder).
    - [x] Cash: tendered amount, non-cash overpayment not allowed.
    - [x] Credit sale: check credit limit, record in customer due ledger.
    - [x] Loyalty: earn points, record in loyalty ledger, redeem with balance validation.
    - [x] Store credit: spend from store credit ledger, validate sufficient balance.
  - **Testing:** Cash sale, card sale, split payment, credit sale with/without limit, loyalty earn/redeem, store credit spend. Idempotency (double-submit prevention).
  - **Acceptance Criteria:** POS sale creates Order + POSSale + PaymentTransactions + InventoryTransactions + ledger entries. All in one transaction. Idempotent.
  - **Estimated Complexity:** Very Large

- [x] TASK-POS-009 — Implement held cart service
  - **Dependencies:** TASK-POS-007.
  - **Backend Work:**
    - [x] Create `held-cart.service.ts`: hold (save current cart items), recall (restore to checkout), list (held carts for current shift).
  - **Estimated Complexity:** Small

---

## Module 02.3 — Sales Return and Credit Notes (Backend)

**Vision Reference:** §06.4 (Sales Return)
**Architecture Reference:** §3 POS module, Decision 5

- [x] TASK-POS-010 — Implement POS return service (sales return → credit note)
  - **Objective:** Complete sales return workflow per Vision §06.4 steps 1–7.
  - **Dependencies:** TASK-POS-008, TASK-FIN-006 (credit note service).
  - **Backend Work:**
    - [x] Create `pos-return.service.ts`: validateReturn (return window), processReturn (validate quantity ≤ sold - prior returns, restock decision per line, createCreditNote via finance service, settlement: refund/store credit/due reduction, restockReturnWithManager, loyalty reversal).
    - [ ] In IRD mode: credit note sent to CBMS immediately (see TASK-POS-015).
    - [x] The original sale is never edited.
    - [x] Emit PosReturnProcessedEvent.
  - **Testing:** Full return flow. Partial return. Return with batch/serial (when Inventory active). Over-return rejection. Split-payment refund allocation.
  - **Acceptance Criteria:** Sales return creates credit note + inventory transactions + ledger entries + payment transaction. Original sale unchanged.
  - **Estimated Complexity:** Very Large

---

## Module 02.4 — Simple Purchase and Purchase Return (Backend)

**Vision Reference:** §09.1, §06.4 (Purchase Return)
**Architecture Reference:** §3 POS module

- [x] TASK-POS-011 — Create POSPurchase and POSPurchaseItem entities
  - **Objective:** Simple purchase entry for POS (Vision §09.1).
  - **Dependencies:** TASK-CON-004 (contacts for supplier).
  - **Backend Work:**
    - [x] Create `pos-purchase.entity.ts`: supplierId (FK to Contact), shiftId, items[], totalAmount, paymentStatus (paid/partially_paid/unpaid), billReference, date.
    - [x] Create `pos-purchase-item.entity.ts`: purchaseId, productId, productVariantId, quantity, costPrice.
    - [x] Create tenant migration.
  - **Estimated Complexity:** Small

- [x] TASK-POS-012 — Implement POS purchase service
  - **Objective:** Record purchases, increase stock, update supplier payable.
  - **Dependencies:** TASK-POS-011, TASK-INV-003, TASK-FIN-004.
  - **Backend Work:**
    - [x] Create `pos-purchase.service.ts`: createPurchase (sequential numbering, increase stock via receiveStockBulk, record supplier payable ledger entry if unpaid, record payment transaction if paid).
    - [x] Create `supplier-payment.service.ts`: standalone supplier payment recording.
    - [x] Emit PurchaseCreatedEvent.
  - **Testing:** Purchase with full payment, partial payment, unpaid. Supplier payable balance. Stock increase.
  - **Acceptance Criteria:** Purchases increase stock and create cost layers. Supplier payable is tracked.
  - **Estimated Complexity:** Medium

- [x] TASK-POS-013 — Implement POS purchase return service (→ debit note)
  - **Objective:** Purchase return workflow per Vision §06.4 (Purchase Return).
  - **Dependencies:** TASK-POS-012, TASK-FIN-006 (debit note service).
  - **Backend Work:**
    - [x] Create `pos-purchase-return.service.ts`: processReturn (lookup purchase, createDebitNote via finance service, reduce stock via adjustStock, settle payable via supplier payable ledger).
    - [x] Emit PurchaseCancelledEvent.
  - **Testing:** Full purchase return. Quantity validation. Payable reduction.
  - **Acceptance Criteria:** Purchase return creates debit note + inventory transactions + supplier payable ledger entry.
  - **Estimated Complexity:** Medium

---

## Module 02.5 — IRD/CBMS Billing (Backend)

**Vision Reference:** §06.7
**Architecture Reference:** §3 POS module (ird.service.ts)

- [x] TASK-POS-014 — Create ReturnPolicy entity
  - **Objective:** Configurable return policy per organization (Vision §06.4).
  - **Dependencies:** None.
  - **Backend Work:**
    - [x] Create `return-policy.entity.ts`: returnWindowDays, permittedRefundMethods[], managerApprovalAboveAmount, requireReceipt.
    - [x] Create tenant migration.
  - **Estimated Complexity:** Small

- [x] TASK-POS-015 — Implement IRD/CBMS service
  - **Objective:** Real-time bill and credit note reporting to CBMS (Vision §06.7).
  - **Dependencies:** TASK-POS-008 (pos sale), TASK-POS-010 (credit notes).
  - **Backend Work:**
    - [x] Create `ird.service.ts`: event-driven sync (@OnEvent SaleCompleted/ReturnProcessed), exponential backoff retry (max 5 attempts), sync status tracking (pending/synced/failed), CBMS API integration point ready.
    - [ ] Configuration: per-org PAN, CBMS endpoints (sandbox/production), username, password. Not yet implemented — requires tenant settings.
    - [x] Never block the counter: if CBMS is down, bill is issued and queued for retry.
    - [x] Create `ird-sync.controller.ts`: sync monitor endpoints (status, retry).
  - **Testing:** Successful sync. Failed sync with retry. "Already exists" response. Network down → queue → retry on recovery. Concurrent register numbering.
  - **Acceptance Criteria:** Every bill and credit note is posted to CBMS. Failures retry automatically. Selling is never blocked.
  - **Estimated Complexity:** Large

---

## Module 02.6 — POS Reports (Backend)

**Vision Reference:** §06.5b, §13

- [x] TASK-POS-016 — Implement shift report and export service
  - **Objective:** Auto-send end-of-shift report, support PDF/Excel export.
  - **Dependencies:** TASK-POS-003 (shifts), TASK-NOT-002 (notification service).
  - **Backend Work:**
    - [x] Create `shift-report.service.ts`: compiles shift summary (sales count, voided count, payment breakdown, cash events, expected vs counted cash, discrepancy), CSV export.
    - [ ] Create `report-export.service.ts`: generate PDF and Excel for shift summary, daily cash report, staff accountability, discrepancy report, cash movement log, IRD registers.
    - [ ] Auto-send on ShiftClosedEvent via notification service.
  - **Testing:** Report content accuracy. PDF/Excel generation. Email delivery on shift close.
  - **Acceptance Criteria:** Owner receives shift report automatically. Reports are exportable.
  - **Estimated Complexity:** Medium

- [x] TASK-POS-017 — Create POS controller and module
  - **Objective:** REST endpoints for all POS operations.
  - **Dependencies:** All POS backend services.
  - **Backend Work:**
    - [x] Create `pos.controller.ts`: endpoints for register CRUD, shift open/close/review, POS sale, held carts, returns, purchases, purchase returns, reports, IRD sync.
    - [x] Create `pos.module.ts` with all POS providers.
    - [x] Permission guards on every endpoint using Architecture §6 permissions.
  - **Testing:** Full API integration tests for every POS endpoint.
  - **Acceptance Criteria:** All POS operations available via REST API with proper auth and permission checks.
  - **Estimated Complexity:** Medium

---

## Module 02.7 — POS App Shell (Frontend)

**Vision Reference:** §03 (Navigation rules)
**Architecture Reference:** §4 `(pos)` route group

- [x] TASK-POSFE-001 — Create POS route group and layout
  - **Objective:** `(pos)/layout.tsx` with minimal chrome, touch-optimized sidebar.
  - **Dependencies:** TASK-POS-017 (POS API available).
  - **Frontend Work:**
    - [x] Create `src/app/(pos)/layout.tsx` with sidebar: Register · Sales & Returns · Purchases & Returns · Products · Contacts · Reports · Settings (7 items per Vision §03).
    - [x] Touch-friendly: large targets, minimal chrome.
    - [x] Responsive: tablet, phone, desktop.
    - [x] Create `lib/api/pos/` API client directory for all POS endpoints.
  - **Acceptance Criteria:** POS has its own app experience, separate from Commerce dashboard.
  - **Estimated Complexity:** Medium

---

## Module 02.8 — Checkout Interface (Frontend)

**Vision Reference:** §06.1, §06.2
**Architecture Reference:** §4 `(pos)/register/`, components/pos/checkout/

- [x] TASK-POSFE-002 — Implement product search component (barcode + text)
  - **Dependencies:** TASK-POSFE-001.
  - **Frontend Work:**
    - [x] Create `components/pos/ProductSearch.tsx`: USB/BT barcode scanning, text search with typeahead by name/SKU/barcode.
    - [x] Create `hooks/use-barcode-scanner.ts`.
    - [x] Scan adds item; scanning again increases quantity.
    - [x] Variant barcode adds variant directly; parent barcode prompts variant picker.
  - **Estimated Complexity:** Large

- [x] TASK-POSFE-003 — Implement touch grid and visual categories
  - **Dependencies:** TASK-POSFE-001.
  - **Frontend Work:**
    - [x] Create `components/pos/checkout/touch-grid.tsx`: image tiles with breadcrumbs for categories.
    - [x] Quick-add / favourites pinned on checkout (product posFavourite field).
    - [x] Search and barcode always remain available alongside grid.
  - **Estimated Complexity:** Medium

- [x] TASK-POSFE-004 — Implement variant picker
  - **Dependencies:** TASK-POSFE-002.
  - **Frontend Work:**
    - [x] Create `components/pos/checkout/variant-picker.tsx`: one-tap variant selection with visual attribute grid.
  - **Estimated Complexity:** Small

- [x] TASK-POSFE-005 — Implement cart panel
  - **Dependencies:** TASK-POSFE-002.
  - **Frontend Work:**
    - [x] Create `components/pos/CartPanel.tsx`: items with quantity adjustment, line and cart discounts (amount or %), notes per line and per cart, hold/recall buttons, clear subtotal/tax/discount/total.
    - [x] Create `hooks/use-pos-checkout.ts` for state management.
  - **Estimated Complexity:** Medium

- [x] TASK-POSFE-006 — Implement payment panel
  - **Dependencies:** TASK-POSFE-005.
  - **Frontend Work:**
    - [x] Create `components/pos/PaymentDialog.tsx`: split payment with cash/card/wallet/store credit/loyalty, tendered amount with change due, quick-cash buttons, remaining amount display, credit sale toggle (if permitted).
    - [x] Complete sale only when payment rules satisfied.
  - **Estimated Complexity:** Large

- [x] TASK-POSFE-007 — Implement customer quick-create at checkout
  - **Dependencies:** TASK-POSFE-005.
  - **Frontend Work:**
    - [x] Create `components/pos/checkout/customer-quick-create.tsx`: search by name/phone, quick-create with just phone + name, duplicate detection (show match suggestion).
    - [x] Create `hooks/use-contact.ts`: contact search + quick-create hook.
    - [x] Show: purchase history, due balance, store credit, loyalty points per permission.
  - **Estimated Complexity:** Medium

- [x] TASK-POSFE-008 — Implement receipt and numpad components
  - **Dependencies:** TASK-POSFE-006.
  - **Frontend Work:**
    - [x] Create `components/pos/checkout/receipt.tsx`: printable, with barcode, invoice number, configurable layout, reprint marked as copy.
    - [x] Create `components/pos/checkout/numpad.tsx`: touch-friendly number input.
  - **Estimated Complexity:** Medium

- [x] TASK-POSFE-009 — Assemble register/checkout page
  - **Dependencies:** TASK-POSFE-002 through TASK-POSFE-008.
  - **Frontend Work:**
    - [x] Create `src/app/(pos)/pos/register/page.tsx`: compose all checkout components into one fast scan-add-pay-print screen.
    - [x] Guest/walk-in checkout (no customer required).
    - [x] Basic stock status on tiles and search results.
  - **Acceptance Criteria:** Cashier can scan → add → pay → print in ≤ 3 clicks for a simple sale.
  - **Estimated Complexity:** Medium

---

## Module 02.9 — Shift Management UI (Frontend)

**Vision Reference:** §06.5, §06.5b
**Architecture Reference:** §4 `(pos)/shift/`, components/pos/shift/

- [x] TASK-POSFE-010 — Implement shift UI components
  - **Dependencies:** TASK-POSFE-001.
  - **Frontend Work:**
    - [x] Create `components/pos/shift/open-shift-dialog.tsx`: opening float entry, carry-over from previous shift display.
    - [x] Create `components/pos/shift/close-shift-dialog.tsx`: closing count, blind mode toggle, discrepancy display, mandatory reason if mismatch, staff confirm.
    - [x] Create `components/pos/shift/cash-event-dialog.tsx`: cash-in, cash-out, cash-drop with reason/category.
    - [x] Create `hooks/use-shift.ts`: current shift context.
  - **Estimated Complexity:** Medium

- [x] TASK-POSFE-011 — Implement shift detail, explain difference, and owner review pages
  - **Dependencies:** TASK-POSFE-010.
  - **Frontend Work:**
    - [x] Create `src/app/(pos)/pos/shift/page.tsx`: shift list by register with status.
    - [x] Create `src/app/(pos)/pos/shift/[id]/page.tsx`: shift detail with explain-difference view, cash events, close/review actions.
    - [x] Create `src/app/(pos)/pos/shift/[id]/review/page.tsx`: owner review workflow (accept, record shortage, write off, adjust).
    - [x] Create `components/pos/shift/explain-difference.tsx` and `shift-review-panel.tsx`.
  - **Acceptance Criteria:** Owner can see every entry contributing to expected cash, review mismatches, and log decisions.
  - **Estimated Complexity:** Large

---

## Module 02.10 — Returns and Purchase UI (Frontend)

**Vision Reference:** §06.4, §09.1
**Architecture Reference:** §4 `(pos)/sales/returns/`, `(pos)/purchases/`

- [x] TASK-POSFE-012 — Implement sales return flow
  - **Dependencies:** TASK-POSFE-009.
  - **Frontend Work:**
    - [x] Create `components/pos/SalesReturnForm.tsx`: bill lookup → item selection (quantity, reason) → restock decision → settlement choice → confirmation.
    - [x] Create `src/app/(pos)/pos/sales/returns/page.tsx`.
  - **Estimated Complexity:** Large

- [x] TASK-POSFE-013 — Implement purchase entry and purchase return flow
  - **Dependencies:** TASK-POSFE-001.
  - **Frontend Work:**
    - [x] Create `components/pos/PurchaseForm.tsx`: supplier ID, product selection, quantities, costs.
    - [x] Create `components/pos/PurchaseReturnForm.tsx`: purchase lookup → items → reason → debit note → settlement.
    - [x] Create `components/pos/PurchasesPageClient.tsx` with toggle for new purchase form.
    - [x] Create `src/app/(pos)/pos/purchases/page.tsx` and `returns/page.tsx`.
  - **Estimated Complexity:** Medium

---

## Module 02.11 — POS Reports, Settings, Sales History (Frontend)

**Vision Reference:** §06.5a, §06.5b, §13
**Architecture Reference:** §4 `(pos)/reports/`, `(pos)/settings/`, `(pos)/sales/`, `(pos)/products/`, `(pos)/contacts/`

- [x] TASK-POSFE-014 — Implement POS reports page
  - **Dependencies:** TASK-POSFE-011.
  - **Frontend Work:**
    - [x] Create `src/app/(pos)/pos/reports/page.tsx` with summary cards (total sales, VAT, shifts, discrepancy) and IRD sync status.
    - [x] Create `components/pos/PosReports.tsx` with shift summary, payment breakdown, IRD sync monitor.
  - **Estimated Complexity:** Large

- [x] TASK-POSFE-015 — Implement POS settings page
  - **Dependencies:** TASK-POSFE-001.
  - **Frontend Work:**
    - [x] Create `src/app/(pos)/pos/settings/page.tsx` with tabs: registers, return policy, payment methods, receipt layout, shift settings, IRD config, loyalty rules, credit settings, alert thresholds.
    - [x] Create `components/pos/settings/` with PaymentMethodsSettings, ReceiptSettings, ShiftSettings, IrdSettings, LoyaltySettings, CreditSettings, AlertSettings.
  - **Estimated Complexity:** Medium

- [x] TASK-POSFE-016 — Implement POS sales history, products, and contacts pages
  - **Dependencies:** TASK-POSFE-001.
  - **Frontend Work:**
    - [x] Create `src/app/(pos)/pos/sales/page.tsx`: sales list with SalesHistory component.
    - [x] Create `src/app/(pos)/pos/sales/[id]/page.tsx`: sale detail view with SaleDetail component.
    - [x] Create `src/app/(pos)/pos/products/page.tsx`: product catalogue with PosProductsList.
    - [x] Create `src/app/(pos)/pos/contacts/page.tsx`: customer/supplier directory with ContactsList component.
  - **Estimated Complexity:** Medium

---

# PHASE 03 — COMMERCE EVOLUTION (BACKEND + FRONTEND) & APP SHELL

Progress: 18/19 completed (1 task partially complete — TASK-LAUNCH-001; see Phase 3.1 closure notes)

**Prerequisites:** Phase 01 modules 01.1–01.4 must be complete. Can run in parallel with Phase 02.

---

## Module 03.1 — Order Evolution (Backend)

**Vision Reference:** §07.5, §06.4
**Architecture Reference:** §3 Order module, Decision 7

- [x] TASK-COM-001 — Evolve Order and OrderItem for variants
  - **Objective:** Add variant support to orders, separate payment/fulfilment status.
  - **Dependencies:** TASK-VAR-002.
  - **Backend Work:**
    - [x] Add `productVariantId` (UUID, nullable) to OrderItem.
    - [x] Add `variantNameSnapshot` (varchar, nullable) to OrderItem.
    - [x] Make shipping fields nullable on Order (POS doesn't use them).
    - [x] Add `paymentStatus` field separate from fulfilment status (Vision §07.5).
    - [x] Create tenant migration.
  - **Testing:** Existing orders unaffected. New orders can include variants. POS orders work without shipping.
  - **Estimated Complexity:** Medium

- [x] TASK-COM-002 — Remove exchange type from OrderReturn
  - **Objective:** Vision §06.4: no combined exchange flow. Replacement is a separate sale.
  - **Dependencies:** TASK-COM-001.
  - **Backend Work:**
    - [x] Data migration: convert any existing exchanges to returns (preserve data, remove replacement fields from active records).
    - [x] Remove `exchange` from OrderReturnType enum.
    - [x] Remove replacement fields from OrderReturn and OrderReturnItem.
    - [x] Add `creditNoteId` (UUID FK, nullable) to OrderReturn to link to credit note.
    - [x] Update order return service to create credit notes instead.
  - **Testing:** Existing return data preserved. New returns create credit notes. No exchange flow available.
  - **Acceptance Criteria:** Returns produce credit notes. Replacement is a separate sale.
  - **Estimated Complexity:** Medium

- [x] TASK-COM-003 — Integrate Commerce orders with shared finance
  - **Objective:** Commerce returns use finance module credit notes and ledgers.
  - **Dependencies:** TASK-COM-002, TASK-FIN-006.
  - **Backend Work:**
    - [x] Update order return service to use `credit-note.service.ts` for creating credit notes.
    - [x] Online returns: return request → reason → item/quantity → status → refund or store-credit outcome → link to original order and payment → stock disposition.
    - [x] Returns started in one app visible to the other (Vision §07.6).
  - **Testing:** Online return creates credit note. POS can see Commerce returns and vice versa.
  - **Estimated Complexity:** Medium

---

## Module 03.2 — Stock Reservation for Commerce (Backend)

**Vision Reference:** §07.3, §05.1

- [x] TASK-COM-004 — Integrate Commerce order lifecycle with stock reservation
  - **Objective:** Reserve stock on order placement, release on cancel, deduct on fulfilment.
  - **Dependencies:** TASK-INV-004 (reservation service).
  - **Backend Work:**
    - [x] Hook into order lifecycle: on order confirmed → reserve stock. On cancel → release. On fulfilment → convert to deduction.
    - [x] Prevent or warn about overselling per store settings (Vision §07.3).
    - [x] Simple reservation: no warehouse/lot/serial controls when Inventory is off.
    - [x] Emit StockReservedEvent and StockReservationReleasedEvent.
  - **Testing:** Reserve on order. Release on cancel. Deduct on fulfil. Oversell prevention.
  - **Estimated Complexity:** Medium

---

## Module 03.3 — Storefront Variant Support (Backend)

**Vision Reference:** §07.2

- [x] TASK-COM-005 — Update storefront product API for variants
  - **Objective:** Storefront product pages show variant selectors and per-variant availability.
  - **Dependencies:** TASK-VAR-004, TASK-COM-004.
  - **Backend Work:**
    - [x] Update storefront product endpoints to include variants with their attributes, prices, availability.
    - [x] Per-variant availability (in stock / low / out).
    - [x] Commerce-specific fields (visibility, SEO) extend shared product.
  - **Testing:** Storefront API returns variants. Per-variant stock is accurate.
  - **Estimated Complexity:** Medium

- [x] TASK-COM-006 — Update Cart for variant support
  - **Objective:** Cart items reference specific variants.
  - **Dependencies:** TASK-COM-005.
  - **Backend Work:**
    - [x] Add `productVariantId` to CartItem.
    - [x] Update cart service to validate variant availability.
  - **Estimated Complexity:** Small

- [x] TASK-COM-007 — Update storefront customer to use Contact
  - **Objective:** Link storefront customers to shared contacts.
  - **Dependencies:** TASK-CON-003 (customer migration).
  - **Backend Work:**
    - [x] Storefront registration creates Contact + CustomerProfile.
    - [x] Storefront login uses CustomerProfile auth fields.
    - [x] Match by phone/email to existing contacts (duplicate detection).
  - **Testing:** New registration creates contact. Existing customer login still works.
  - **Estimated Complexity:** Medium

- [x] TASK-COM-008 — Verify existing Commerce functionality
  - **Objective:** Regression testing of all existing Commerce features.
  - **Dependencies:** All Phase 03 backend tasks.
  - **Testing:**
    - [x] Product CRUD (simple products backward compatible).
    - [x] Order lifecycle (create, confirm, process, ship, deliver, cancel).
    - [x] Payment flows (all existing gateways).
    - [x] Return/refund flows (now via credit notes).
    - [x] Storefront shopping experience.
    - [x] Cart operations.
    - [x] Discount application.
    - [x] Customer registration and login.
  - **Acceptance Criteria:** All existing Commerce functionality works without regression.
  - **Estimated Complexity:** Medium

---

## Module 03.4 — App Launcher and Marketplace (Frontend)

**Vision Reference:** §12.4
**Architecture Reference:** §4 `(launcher)` route group

- [ ] TASK-LAUNCH-001 — Create launcher route group and pages (partial: launcher, marketplace, activation and pricing work; no multi-org switcher backend)
  - **Dependencies:** TASK-SUB-001 (per-app subscriptions).
  - **Frontend Work:**
    - [x] Create `src/app/(launcher)/layout.tsx`: global shell with org switch, profile, notifications — org switch dropdown links to login for org switching (single-tenant session architecture).
    - [x] Create `src/app/(launcher)/page.tsx`: shows activated apps (Commerce, POS, Inventory, CRM), switch between them. No second dashboard (Vision §12.4).
    - [x] Create `src/app/(launcher)/marketplace/page.tsx`: browse, compare, activate, manage subscriptions, per-app pricing display.
    - [x] Create `components/launcher/app-card.tsx` and `marketplace-card.tsx`.
    - [x] Create `lib/api/launcher/` API client.
  - **Acceptance Criteria:** User can switch between activated apps. Marketplace shows per-app plans. Activation triggers subscription.
  - **Estimated Complexity:** Large

---

## Module 03.5 — Commerce Dashboard Evolution (Frontend)

**Vision Reference:** §03, §04, §07
**Architecture Reference:** §4 `(dashboard)` evolved

- [x] TASK-COMFE-001 — Evolve Commerce sidebar to match Vision
  - **Dependencies:** TASK-LAUNCH-001.
  - **Frontend Work:**
    - [x] Update `(dashboard)/layout.tsx` sidebar to: Home · Orders · Products · Customers · Storefront · Settings (6 items per Vision §03).
    - [x] Keep all existing pages accessible but reorganize navigation.
  - **Estimated Complexity:** Medium

- [x] TASK-COMFE-002 — Implement product variant editor
  - **Dependencies:** TASK-VAR-004.
  - **Frontend Work:**
    - [x] Update product create/edit forms with Vision §04 7-step flow: 1. Name → 2. Simple or variants → 3. Price → 4. SKU/barcode → 5. Stock tracking → 6. Save → 7. Optional advanced (variants, batch, serial, expiry, warehouses, online listing). Creation is a 7-step stepper in `ProductForm.tsx`; edit keeps the single-page form. Step 7 exposes persisted `trackingMode` (none/batch/serial/expiry), online listing (`isActive`), organization, handle, badges and attributes; warehouses are shared and managed from Inventory → Warehouses rather than per product. Backend `CreateProductDto`/`UpdateProductDto` accept `trackingMode`.
    - [x] Attribute definition UI, value entry, combination preview and selection.
    - [x] Per-variant SKU/barcode/price/image editing.
    - [x] Form adapts to activated apps.
  - **Estimated Complexity:** Large

- [x] TASK-COMFE-003 — Update storefront for variants
  - **Dependencies:** TASK-COM-005.
  - **Frontend Work:**
    - [x] Add variant selectors (dropdowns/swatches) to product pages.
    - [x] Per-variant availability display.
    - [x] Variant barcode and SKU on receipts — OrderItem now snapshots `productBarcodeSnapshot`; POS sale detail response returns name/SKU/barcode/variant/attributes snapshots and payments; FE `Receipt` and `SaleDetail` render them and support print/reprint with print-count tracking.
  - **Estimated Complexity:** Medium

- [x] TASK-COMFE-004 — Evolve customer pages to contact-based
  - **Dependencies:** TASK-CON-004, TASK-COM-007.
  - **Frontend Work:**
    - [x] Create `components/contact/contact-list.tsx`, `contact-form.tsx`, `contact-merge-dialog.tsx`, `supplier-profile-form.tsx`.
    - [x] Update Commerce customer pages to use shared contact data.
    - [x] Duplicate detection UI on customer creation.
  - **Estimated Complexity:** Medium

- [x] TASK-COMFE-005 — Update order pages for variants and separate payment/fulfilment status
  - **Dependencies:** TASK-COM-001.
  - **Frontend Work:**
    - [x] Order list: channel badge (Commerce/POS), separate payment/fulfilment status columns.
    - [x] Order detail: variant name display, payment status distinct from fulfilment.
    - [x] Return flow: credit-note based returns (no exchange type).
  - **Estimated Complexity:** Medium

- [x] TASK-COMFE-006 — Add feature toggle settings UI
  - **Dependencies:** TASK-TOG-001.
  - **Frontend Work:**
    - [x] Add feature toggles section to Commerce settings page.
    - [x] Create `hooks/use-feature-toggle.ts`: checks the organization toggle (via `FeatureToggleProvider` fed by `GET /admin/feature-toggles/effective`) and optional RBAC permission. Used by POS payment (loyalty/credit), blind closing, register sessions/shift navigation and checkout.
    - [x] Hidden features do not render (never greyed out, Vision §14).
  - **Estimated Complexity:** Medium

---

## Module 03.6 — Global Shared Components (Frontend)

**Vision Reference:** §03
**Architecture Reference:** §4 components/global/, hooks/

- [x] TASK-GLOBAL-001 — Implement global search (Cmd+K)
  - **Dependencies:** Phases 01–03 backend complete.
  - **Frontend Work:**
    - [x] Create `components/global/global-search.tsx`: command palette style, search across products, contacts, documents. Context-aware (filtered by current app). "+ New" quick creation.
    - [x] Create `hooks/use-global-search.ts`.
  - **Acceptance Criteria:** One search bar finds products, contacts, documents across all apps.
  - **Estimated Complexity:** Medium

- [x] TASK-GLOBAL-002 — Implement notification bell
  - **Dependencies:** TASK-NOT-002.
  - **Frontend Work:**
    - [x] Create `components/global/notification-bell.tsx`: unread count, notification list grouped by app, mark read, click navigates to source document.
    - [x] Create `hooks/use-notifications.ts`: polling or websocket for real-time updates.
    - [x] Create `lib/api/notification/` API client directory.
  - **Estimated Complexity:** Medium

- [x] TASK-GLOBAL-003 — Implement guided setup wizard
  - **Dependencies:** TASK-LAUNCH-001.
  - **Frontend Work:**
    - [x] Create `components/global/guided-setup-wizard.tsx`: reusable stepper component.
    - [x] Implement wizards for: first POS setup (register, payment methods), activate Inventory (warehouse mapping, Vision §05.3), enable tracking on existing stock (Vision §14), first Commerce setup.
    - [x] Optional steps can be skipped.
  - **Acceptance Criteria:** New users get guided setup. Steps are skippable. Plain language.
  - **Estimated Complexity:** Medium

---

## Module 03.7 — Superadmin Evolution (Frontend)

- [x] TASK-COMFE-007 — Evolve superadmin for per-app plan management
  - **Dependencies:** TASK-SUB-001.
  - **Frontend Work:**
    - [x] Update `(superadmin)` pages to manage per-app plans, entitlements, pricing.
  - **Estimated Complexity:** Small


### Phase 3.1 Closure Notes (2026-12-16)

**Completed in this pass**

- Org-level feature-toggle enforcement:
  - `FeatureTogglesService` validates the 8 keys (`register_sessions`, `blind_closing`, `credit_sales`, `loyalty_programme`, `stock_reservation`, `batch_tracking`, `serial_tracking`, `expiry_tracking`) and 4 levels (`organization`, `app`, `warehouse`, `register`); organization rows use `levelId = null`, specific levels override the org default, missing rows resolve **false**.
  - `GET admin/feature-toggles/effective` returns the org-level map for any admin; FE `FeatureToggleProvider` + rewritten `useFeatureToggle(feature, permission?)` consume it.
  - Enforced in backend: `PosSaleService` rejects credit sales when `credit_sales` is off and loyalty earn/redeem/loyalty-method payments when `loyalty_programme` is off; shift is required iff `register_sessions` is on (direct `POST admin/pos/sales` route for shiftless sales); `ShiftService` rejects opening shifts when `register_sessions` is off, rejects `blindClosing: true` when `blind_closing` is off and forces blind closing on close when on; `OrderService` skips stock reservation and the `inventory.reserved` event when `stock_reservation` is off (fulfilment still deducts from free stock; release stays idempotent).
  - Enforced in FE: loyalty method and credit-sale action hidden when toggles are off; blind-closing UI reflects the org toggle; register/shift navigation and shiftless checkout follow `register_sessions`.
- POS receipts: `OrderItem.productBarcodeSnapshot` added; `PosSale.shiftId` nullable; `PosSaleService.findOne` returns item snapshots (name, SKU, barcode, variant, attributes, price, discount) and payment rows (method, amount, status, paidAt); FE receipts/detail use snapshots and print/reprint calls `POST admin/pos/sales/:id/print`. Migration `1792600000000-phase031FeatureToggleEnforcementAndReceiptSnapshots.ts` covers both columns.
- Product creation: 7-step stepper in `ProductForm.tsx` (existing edit form preserved) with persisted `trackingMode` on create/update.
- Notifications: added `NotificationsListener` creating owner in-app notifications from order/POS sale/shift close/return/purchase events; FE grouping helper maps source documents (and type namespace fallback) to Commerce/POS/Inventory/CRM/Other and tests cover it.
- Migration repair: base migration `SubscriptionPerApp` had not been applied (`tenant_subscriptions.app` missing), and tenant Phase 01 referenced a non-existent `"inventory"` table and `"inventory_transaction_type_enum"` enum (actual names: `"inventories"`, `"inventory_transactions_type_enum"`), which blocked Phase 01–03.1 on every existing tenant schema. Fixed the Phase 01 migration; `migrate-tenants.ts` now runs the committed migrations through `SchemaProvisioner` instead of generating per-schema diffs; added `migration:baseline:tenants` (`baseline-legacy-tenants.ts`) to safely record committed migrations for schemas previously created by the old generated-migration script after verifying schema parity. Also exported `TypeOrmModule` from the global `RbacModule` so `TenantJwtGuard` can resolve the `Tenant` repository in every admin module (prevents `tenantRepo` being undefined).
- Verification: backend `tsc` clean; backend Jest 35 suites / 420 tests pass; FE `tsc` clean; FE Vitest 2 files / 8 tests pass. Base migrations apply cleanly; all 8 tenant schemas pass `migration:run:tenant`.

**Remaining gaps / honest status**

- `TASK-LAUNCH-001` stays partial: multi-organization switching is **not implemented**. Auth is single-tenant per admin (`Tenant.email` unique, `AdminUser.tenantId`, JWT carries one tenant; FE has one `ee_owner_token` + `ee_tenant` cookie). There is no membership table, org-list endpoint or switch endpoint. A proper implementation needs a user↔organization membership model, org-scoped tokens/session swapping, and an org picker in `(launcher)/layout.tsx`.
- `batch_tracking`, `serial_tracking`, `expiry_tracking` are configurable toggles and product `trackingMode` metadata only; no batch/serial/expiry stock engine or enforcement exists yet (Phase 05 scope).
- Pre-existing Phase 1/2 discrepancies (documented, not resolved in this pass):
  1. **Tenant schema context:** `withTenantSchema` is used by Order, Products, Inventory, Finance, etc., but repository-injected modules — POS (`RegisterService`, `ShiftService`, `PosSaleService`, …), `FeatureTogglesService`, `NotificationsService`/listener, `FinanceService` — query injected repositories directly without setting `search_path`. With the app's default connection (`TypeOrmModule.forRoot` has no schema/options), those queries target the connection default schema rather than the tenant schema in `req.tenant.schemaName`. Feature toggles/notifications therefore rely on the same unresolved schema plumbing as POS. This should be fixed by a shared request-scoped tenant-manager/schema helper (or a tenant-aware repository layer) before production.
  2. **Stock reservation location:** `TASK-INV-004` names `reservation.service.ts`; reservation/release/fulfilment live in `InventoryService` (`reserveBulkWithManager`, `releaseBulkWithManager`, `fulfillBulkWithManager`). Behavior matches intent; file/path differs from Architecture §3. Also the `stock_reservation` toggle now gates whether order placement reserves stock.
  3. **Feature toggle shape:** roadmap names levels `organization/category/product`; implemented/validated levels are `organization/app/warehouse/register` (`FeatureToggle` entity uses `configValue`, not `overrideValue`).
  4. **Notification infrastructure:** `TASK-NOT-002` claims an `alert-evaluator.service.ts` for configurable alert rules; only notification CRUD/listener and alert-rule CRUD exist — no generic rule evaluator or email delivery. File naming is `notifications.service.ts` (plural).
  5. **Events:** roadmap wording `StockReservedEvent` / `StockReservationReleasedEvent` exists in `packages/events`, emitted on `inventory.reserved` / `inventory.released` (with `OrderCreatedEvent`, `PaymentProcessedEvent`, etc.); roadmap naming is close but not exact for every domain.

---

# PHASE 04 — CROSS-APP INTEGRATION & LAUNCH READINESS

Progress: 0/14 completed

**Prerequisites:** Phases 02 and 03 must be complete.

---

## Module 04.1 — Cross-App Workflow Testing

**Vision Reference:** §11 (Flows A–M), §19

- [ ] TASK-INT-001 — Test Flow A: Create product once, available everywhere
  - **Testing:** Create product in POS → visible in Commerce and Inventory. Edit name in Commerce → reflected in POS.
  - **Estimated Complexity:** Small

- [ ] TASK-INT-002 — Test Flow B: POS sale end-to-end
  - **Testing:** Full POS sale with stock deduction, customer history, credit sale, loyalty, cash session update, Commerce availability update.
  - **Estimated Complexity:** Medium

- [ ] TASK-INT-003 — Test Flow C: Commerce order end-to-end
  - **Testing:** Customer places order, stock reserved, payment tracked, fulfilment deducts stock, POS availability updates.
  - **Estimated Complexity:** Medium

- [ ] TASK-INT-004 — Test Flow D: Simple purchase end-to-end
  - **Testing:** Create supplier, record purchase, stock increases, payable updated, supplier visible in POS contacts.
  - **Estimated Complexity:** Small

- [ ] TASK-INT-005 — Test Flow E: Activate Inventory
  - **Testing:** Products, quantities, history stay connected. POS and Commerce keep working. Advanced operations available.
  - **Estimated Complexity:** Medium

- [ ] TASK-INT-006 — Test Flow F: Sales return and credit note end-to-end
  - **Testing:** Lookup sale, partial return, credit note created, refund to original method, stock restored, loyalty reversed, session cash updated. IRD mode: credit note synced to CBMS.
  - **Estimated Complexity:** Medium

- [ ] TASK-INT-007 — Test Flow G: Register session end-to-end
  - **Testing:** Open with float, sales, returns, cash-in/out, close with count, discrepancy reporting, owner review.
  - **Estimated Complexity:** Medium

- [ ] TASK-INT-008 — Test Flow L: Purchase return and debit note
  - **Testing:** Supplier return, debit note created, stock reduced, payable reduced.
  - **Estimated Complexity:** Small

- [ ] TASK-INT-009 — Test Flow M: IRD bill and credit note
  - **Testing:** Sequential BS numbering, CBMS sync, failure retry, duplicate handling, no edit/delete of issued bills.
  - **Estimated Complexity:** Medium

---

## Module 04.2 — Acceptance Criteria Verification

**Vision Reference:** §19

- [ ] TASK-ACC-001 — Verify Platform acceptance criteria (Vision §19)
  - **Testing:**
    - [ ] Product created in any app is the same in all others.
    - [ ] Contact created in any app is the same everywhere.
    - [ ] POS completes sales without CRM or Inventory.
    - [ ] Commerce operates with basic stock without Inventory.
    - [ ] Per-app subscriptions work; entitlement/permission/toggle checked separately.
    - [ ] Downgrade/deactivation preserves data, never blocks core selling.
    - [ ] No silent duplication of products, contacts, stock, or balances.
  - **Estimated Complexity:** Medium

- [ ] TASK-ACC-002 — Verify POS acceptance criteria (Vision §19)
  - **Testing:**
    - [ ] Checkout by barcode and search; variant selection fast and unambiguous.
    - [ ] Split payments reconcile; change is correct.
    - [ ] Returns never exceed returnable quantity; credit note exists for every return.
    - [ ] Customer due, store credit, loyalty, supplier payable are separate and traceable.
    - [ ] Register float, cash movements, closing count traceable; sessions immutable.
    - [ ] IRD mode: bills/credit notes synced; sequential numbering; failures retry.
    - [ ] Shifts: staff, timing, opening/closing balances, expected cash reconciles.
  - **Estimated Complexity:** Medium

- [ ] TASK-ACC-003 — Verify UX acceptance criteria (Vision §19)
  - **Testing:**
    - [ ] Each app has 5–7 sidebar items.
    - [ ] Advanced features hidden when off (never greyed out).
    - [ ] Frequent tasks ≤ 3 clicks.
    - [ ] Product understandable with only one app activated.
  - **Estimated Complexity:** Small

---

## Module 04.3 — Hardening

- [ ] TASK-HARD-001 — Concurrency and edge case testing
  - **Testing:**
    - [ ] Two cashiers selling the last unit simultaneously.
    - [ ] Concurrent stock reservations.
    - [ ] Double-submit prevention (idempotency).
    - [ ] Partial payment edge cases.
    - [ ] Split refund allocation.
    - [ ] Negative stock prevention.
  - **Estimated Complexity:** Medium

- [ ] TASK-HARD-002 — Security audit
  - **Testing:**
    - [ ] Permission enforcement on every endpoint.
    - [ ] Tenant isolation (no cross-tenant data leaks).
    - [ ] Input validation on all APIs.
    - [ ] Audit trail completeness.
  - **Estimated Complexity:** Medium

---

# PHASE 05 — ADVANCED INVENTORY (Vision Phase 2, Backend + Frontend)

Progress: 0/21 completed

**Prerequisites:** Phase 04 must be complete.

---

## Module 05.1 — Multi-Warehouse (Backend)

**Vision Reference:** §05.10–05.12
**Architecture Reference:** §3 Warehouse module

- [ ] TASK-WH-001 — Enable multi-warehouse support
  - **Backend Work:**
    - [ ] Allow creation of multiple warehouses per org.
    - [ ] Assign POS registers to specific warehouses.
    - [ ] Commerce fulfilment from configured warehouse(s).
    - [ ] Warehouse-level permissions (`warehouses:manage`).
  - **Estimated Complexity:** Medium

- [ ] TASK-WH-002 — Implement transfer orders
  - **Vision Reference:** §05.11
  - **Backend Work:**
    - [ ] Create `transfer-order.entity.ts` and `transfer-order-item.entity.ts` per Architecture §3.
    - [ ] Transfer lifecycle: Draft → Confirmed → In transit → Partially received → Received; plus Cancelled.
    - [ ] Stock in transit is neither available in both warehouses nor lost.
    - [ ] Batch, serial, and cost layers travel with transfer.
    - [ ] Discrepancies become adjustments with reasons.
    - [ ] Create `transfer.service.ts`.
    - [ ] Emit TransferDispatchedEvent and TransferReceivedEvent.
  - **Estimated Complexity:** Large

- [ ] TASK-WH-003 — Implement stock counts and adjustments
  - **Vision Reference:** §05.12
  - **Backend Work:**
    - [ ] Create `stock-count.entity.ts`, `stock-count-item.entity.ts`, `stock-adjustment.entity.ts`.
    - [ ] Full and cycle counts by warehouse/location.
    - [ ] Expected vs counted, variance review.
    - [ ] Mandatory reason codes.
    - [ ] Approval for material adjustments.
    - [ ] Before/after audit.
    - [ ] Create `stock-count.service.ts`.
    - [ ] Emit StockCountCompletedEvent.
  - **Estimated Complexity:** Large

---

## Module 05.2 — Batch, Serial, Expiry Tracking (Backend)

**Vision Reference:** §05.6, §05.9

- [ ] TASK-TRACK-001 — Implement batch/lot tracking toggle per product
  - **Backend Work:**
    - [ ] Product trackingMode (none/batch/serial) toggle per product/variant.
    - [ ] Organization defaults, category overrides, product overrides.
    - [ ] Tracking-setup service: when enabling on a product with existing stock, guide user to assign quantity to a batch or enter serials (Vision §14).
    - [ ] Create `tracking-setup.service.ts`.
    - [ ] Permission: `tracking:change_tracking_mode`.
  - **Estimated Complexity:** Medium

- [ ] TASK-TRACK-002 — Implement serial number entity and service
  - **Backend Work:**
    - [ ] Create `serial-number.entity.ts`: unique per product/variant, status (in_stock/sold/returned/scrapped/repair), linked to sale, customer, batch, warranty.
    - [ ] Scan at receipt and sale. Same active serial never sold or received twice.
    - [ ] Full history and lookup.
    - [ ] Permission: `tracking:assign_serial`.
  - **Estimated Complexity:** Medium

- [ ] TASK-TRACK-003 — Implement expiry alerts
  - **Vision Reference:** §05.9
  - **Backend Work:**
    - [ ] Configurable warning window per org/category/product.
    - [ ] "Expiring soon / Expired / Blocked" report.
    - [ ] Expired batches cannot be allocated per policy (override with `tracking:sell_expired` permission, logged).
    - [ ] Notifications via alert evaluator (BatchExpiringEvent).
  - **Estimated Complexity:** Medium

---

## Module 05.3 — Removal Strategies and Costing (Backend)

**Vision Reference:** §05.7, §05.8

- [ ] TASK-COST-001 — Implement removal strategy service (FIFO/LIFO/FEFO/Manual)
  - **Backend Work:**
    - [ ] Create `removal-strategy.service.ts`: configurable at organization, category, product. Product overrides category overrides org.
    - [ ] FEFO suggested when expiry tracking is on.
    - [ ] Expired stock blocked unless permitted (logged).
    - [ ] POS and Commerce never ask user to choose batch unless manual configured.
  - **Estimated Complexity:** Medium

- [ ] TASK-COST-002 — Enhance cost layer consumption for outgoing movements
  - **Backend Work:**
    - [ ] Outgoing movements consume cost layers in configured cost-flow order (FIFO first).
    - [ ] Produces COGS and valuation.
    - [ ] Customer returns restore stock at original cost layer.
    - [ ] Adjustments and transfers preserve cost.
  - **Estimated Complexity:** Large

---

## Module 05.4 — Full Purchasing (Backend)

**Vision Reference:** §09
**Architecture Reference:** §3 Purchase module

- [ ] TASK-PUR-001 — Create purchase order entities
  - **Backend Work:**
    - [ ] Create `purchase-order.entity.ts`, `purchase-order-item.entity.ts`, `goods-receipt.entity.ts`, `goods-receipt-item.entity.ts` per Architecture §3.
    - [ ] Create tenant migrations.
  - **Estimated Complexity:** Medium

- [ ] TASK-PUR-002 — Implement purchase order service
  - **Backend Work:**
    - [ ] Create `purchase.service.ts`: create PO, update, approve, cancel.
    - [ ] Link to shared supplier contacts.
    - [ ] Items reference products/variants.
    - [ ] Permission: `purchases:create`, `purchases:approve`.
  - **Estimated Complexity:** Medium

- [ ] TASK-PUR-003 — Implement receiving service (with batch/serial capture)
  - **Backend Work:**
    - [ ] Create `receiving.service.ts`: receive against PO (full or partial), capture batch/lot + expiry + serials, create cost layers (InventoryBatch), update supplier payable.
    - [ ] Emit PurchaseReceivedEvent.
    - [ ] Expiry alert thresholds apply to new batches.
  - **Estimated Complexity:** Large

- [ ] TASK-PUR-004 — Implement warehouse-aware purchase returns
  - **Backend Work:**
    - [ ] Enhance debit note service for batch/serial/cost layer awareness.
    - [ ] Consume matching batch/serial and cost layer at original cost.
  - **Estimated Complexity:** Medium

---

## Module 05.5 — Inventory App Frontend

**Architecture Reference:** §4 `(inventory)` route group

- [ ] TASK-INVFE-001 — Create Inventory route group and layout
  - **Frontend Work:**
    - [ ] Create `src/app/(inventory)/layout.tsx` with sidebar: Overview · Products · Stock · Purchases · Reports · Settings (6 items per Vision §03).
    - [ ] Create `lib/api/warehouse/` and `lib/api/purchase/` API client directories.
  - **Estimated Complexity:** Small

- [ ] TASK-INVFE-002 — Implement Inventory overview page
  - **Frontend Work:**
    - [ ] Create `src/app/(inventory)/overview/page.tsx`: actionable tiles (total items, on hand, available, reserved, low/out, stock value, pending receipts/transfers, expiring items). Clicking a tile opens filtered list.
  - **Estimated Complexity:** Medium

- [ ] TASK-INVFE-003 — Implement Inventory product detail pages
  - **Frontend Work:**
    - [ ] Create `src/app/(inventory)/products/[id]/page.tsx`: tabs for Overview, Stock, Movements, Batches/Serials, History.
  - **Estimated Complexity:** Medium

- [ ] TASK-INVFE-004 — Implement stock sub-views (movements, transfers, counts, adjustments)
  - **Frontend Work:**
    - [ ] Create pages under `src/app/(inventory)/stock/`: movements, transfers, counts, adjustments.
    - [ ] Create `components/warehouse/transfer-order-form.tsx`, `stock-count-form.tsx`.
  - **Estimated Complexity:** Large

- [ ] TASK-INVFE-005 — Implement warehouse management pages
  - **Frontend Work:**
    - [ ] Create `src/app/(inventory)/warehouses/`: list and detail pages.
    - [ ] Create `components/warehouse/warehouse-form.tsx`, `warehouse-selector.tsx`.
  - **Estimated Complexity:** Medium

- [ ] TASK-INVFE-006 — Implement purchase order and receiving pages
  - **Frontend Work:**
    - [ ] Create `src/app/(inventory)/purchases/`: PO list, PO detail, goods receiving with batch/serial capture.
    - [ ] Create `components/purchase/purchase-order-form.tsx`, `goods-receipt-form.tsx`.
  - **Estimated Complexity:** Large

- [ ] TASK-INVFE-007 — Implement Inventory reports and settings pages
  - **Frontend Work:**
    - [ ] Reports: valuation, stock by warehouse, low stock, expiry, movement history, batch/serial traceability.
    - [ ] Settings: warehouses, tracking defaults, removal strategies, expiry alerts, transfer approvals, costing.
  - **Estimated Complexity:** Medium

---

## Module 05.6 — POS Enhancement for Tracked Products (Backend + Frontend)

**Vision Reference:** §06.6, §12.3

- [ ] TASK-POSADV-001 — Enhance POS checkout for batch/serial products
  - **Frontend Work:**
    - [ ] Batch items: automatic selection by removal strategy; warn near expiry; block expired unless permitted.
    - [ ] Serial items: scan/select serial at sale.
    - [ ] Only visible when Inventory is active and tracking is on for the product.
  - **Backend Work:**
    - [ ] Update POS sale service to record batch/serial on sale. Consume matching cost layer.
  - **Estimated Complexity:** Medium

- [ ] TASK-POSADV-002 — Implement Inventory deactivation consolidation
  - **Vision Reference:** §12.3
  - **Backend Work:**
    - [ ] Before deactivating Inventory: show which warehouses have stock, let user pick target warehouse, merge quantities, then deactivate. Never silently lose stock.
  - **Frontend Work:**
    - [ ] Consolidation wizard in marketplace/settings.
  - **Estimated Complexity:** Medium

---

# PHASE 06 — ADVANCED CRM (Vision Phase 3, Backend + Frontend)

Progress: 0/22 completed

**Prerequisites:** Phase 04 must be complete.

---

## Module 06.1 — CRM Backend

**Vision Reference:** §08
**Architecture Reference:** §3 CRM module

- [ ] TASK-CRM-001 — Create Lead entity and service
  - **Backend Work:**
    - [ ] Create `lead.entity.ts`: contactId, source, status, qualification, notes.
    - [ ] Create lead service: CRUD, convert to customer (without losing history).
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-002 — Create Pipeline and Opportunity entities
  - **Backend Work:**
    - [ ] Create `pipeline-stage.entity.ts`: name, position, probability.
    - [ ] Create `opportunity.entity.ts`: contactId, pipelineStageId, value, expectedCloseDate, assignedTo.
    - [ ] Create pipeline service: CRUD stages, move opportunities between stages.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-003 — Create Activity entity and service
  - **Backend Work:**
    - [ ] Create `activity.entity.ts`: contactId, type (task/call/meeting/follow-up), dueDate, assignedTo, status, notes.
    - [ ] Activity service: CRUD, reminders, assignment.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-004 — Create Segment entity and service
  - **Backend Work:**
    - [ ] Create `segment.entity.ts`: name, rules (JSONB), type.
    - [ ] Dynamic segmentation: top spenders, inactive customers, customers with dues.
    - [ ] Permission: `crm:manage_segments`.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-005 — Implement Customer 360 service
  - **Vision Reference:** §08.2
  - **Backend Work:**
    - [ ] Aggregate: contact info, POS purchase history, Commerce order history, returns, dues, store credit, loyalty, notes, activities. All from existing data.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-006 — Implement loyalty programme management
  - **Vision Reference:** §08.6
  - **Backend Work:**
    - [ ] CRM manages: tiers, campaigns, expiry rules.
    - [ ] POS/Commerce continue to earn/redeem.
    - [ ] Permission: `crm:manage_loyalty_programme`.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-007 — Implement supplier relationship view service
  - **Vision Reference:** §08.3
  - **Backend Work:**
    - [ ] Supplier details, purchase history, bills, payments, outstanding payable, notes, products supplied.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-008 — Add CRM RBAC permissions and preset roles
  - **Backend Work:**
    - [ ] Add `crm` permissions per Architecture §6: view, manage_leads, manage_pipeline, manage_activities, manage_segments, manage_loyalty_programme.
    - [ ] Add `warehouse_manager` preset role per Architecture §6.
  - **Estimated Complexity:** Small

- [ ] TASK-CRM-009 — Create CRM controller and module
  - **Backend Work:**
    - [ ] REST endpoints for leads, pipeline, activities, segments, Customer 360, supplier relationship view.
    - [ ] Permission guards on every endpoint.
    - [ ] Create `lib/api/crm/` on frontend.
  - **Estimated Complexity:** Medium

---

## Module 06.2 — CRM Frontend

**Architecture Reference:** §4 `(crm)` route group

- [ ] TASK-CRMFE-001 — Create CRM route group and layout
  - **Frontend Work:**
    - [ ] Create `src/app/(crm)/layout.tsx` with sidebar: Home · Contacts · Pipeline · Activities · Reports · Settings (6 items per Vision §03).
  - **Estimated Complexity:** Small

- [ ] TASK-CRMFE-002 — Implement CRM home page
  - **Frontend Work:**
    - [ ] Actionable: dues overview, follow-ups, pipeline summary.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRMFE-003 — Implement contacts directory and Customer 360
  - **Frontend Work:**
    - [ ] Full contact directory with search, filter, segment.
    - [ ] Customer 360 page: all history across apps (Vision §08.2).
    - [ ] Supplier relationship view (Vision §08.3).
  - **Estimated Complexity:** Large

- [ ] TASK-CRMFE-004 — Implement pipeline page
  - **Frontend Work:**
    - [ ] Visual pipeline with drag-and-drop stages.
    - [ ] Opportunity cards with value, expected close, assigned user.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRMFE-005 — Implement activities page
  - **Frontend Work:**
    - [ ] Task, call, meeting, follow-up management.
    - [ ] Calendar or timeline view. Reminders.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRMFE-006 — Implement CRM reports and settings
  - **Frontend Work:**
    - [ ] Reports: contact growth, dues overview, segments, pipeline reports.
    - [ ] Settings: pipeline stages, loyalty programme, segments configuration.
  - **Estimated Complexity:** Medium

---

## Module 06.3 — CRM Integration Testing

- [ ] TASK-CRM-INT-001 — Test Flow K: Add CRM later
  - **Testing:** Existing POS/Commerce contacts appear in CRM. Online customers matched carefully. Dues, store credit, loyalty remain separate. New CRM contacts appear in POS/Commerce.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-INT-002 — Verify CRM acceptance criteria (Vision §19)
  - **Testing:**
    - [ ] POS/Commerce customers and suppliers appear in one directory.
    - [ ] Duplicate detection/merge preserves history.
    - [ ] Dues, payables, store credit, loyalty are distinguished.
    - [ ] Lightweight contact features work in POS without CRM access.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-INT-003 — CRM regression testing
  - **Testing:** Verify CRM operations do not regress POS or Commerce functionality.
  - **Estimated Complexity:** Small

- [ ] TASK-CRM-INT-004 — Verify Commerce acceptance criteria (Vision §19)
  - **Testing:**
    - [ ] Products created in Commerce appear in POS and Inventory; variants shared.
    - [ ] Reservations and releases never create duplicate or negative movements.
    - [ ] Payment status separate from fulfilment status.
    - [ ] Advanced warehouse/lot/serial controls only when Inventory active.
    - [ ] Returns link to original order and payment; no conflict with POS records.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-INT-005 — Test Flow H: Inter-warehouse transfer end-to-end
  - **Testing:** Create transfer A → B, dispatch (stock in transit), receive (full/partial), cost layers and batches carry across, discrepancies recorded, POS/Commerce availability reflects assigned warehouses.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-INT-006 — Test Flow I: Selling a tracked product
  - **Testing:** Scan tracked product, automatic batch selection by removal strategy, expiry warnings, serial scan, sale records batch/serial, cost layer consumed, traceability links to customer.
  - **Estimated Complexity:** Medium

- [ ] TASK-CRM-INT-007 — Test Flow J: Receiving with batch/serial
  - **Testing:** Open PO, enter received quantities, enter/scan batch + expiry + serials, stock increases, cost layer created, payable updated, expiry alerts apply.
  - **Estimated Complexity:** Medium

---

# REQUIREMENT TRACEABILITY MATRIX

| Requirement ID | Requirement | Phase | Task IDs | Status |
|---|---|---|---|---|
| REQ-CON-001 | One contact record per person/company reused by every app | Phase 01 | TASK-CON-001–005 | ✅ Complete |
| REQ-CON-002 | Customer bridge preserves existing relations | Phase 01 | TASK-CON-002–003 | ✅ Complete |
| REQ-CON-003 | Migrate existing customers to Contact model | Phase 01 | TASK-CON-003 | ✅ Complete |
| REQ-VAR-001 | Product attributes and variant combinations | Phase 01 | TASK-VAR-001–004 | ✅ Complete |
| REQ-VAR-002 | Per-variant SKU/barcode/price/stock | Phase 01 | TASK-VAR-002 | ✅ Complete |
| REQ-VAR-003 | Product type (simple/variable/service) | Phase 01 | TASK-VAR-003 | ✅ Complete |
| REQ-VAR-004 | Weighed items for POS scales | Phase 01 | TASK-VAR-003 | ✅ Complete |
| REQ-INV-001 | Default warehouse for single-location businesses | Phase 01 | TASK-INV-001 | ✅ Complete |
| REQ-INV-002 | Variant-aware and warehouse-ready inventory | Phase 01 | TASK-INV-002–003 | ✅ Complete |
| REQ-INV-003 | Stock reservation for Commerce orders | Phase 01 | TASK-INV-004 | ✅ Complete |
| REQ-INV-004 | Multi-warehouse (Phase 2) | Phase 05 | TASK-WH-001 | Not Started |
| REQ-INV-005 | Transfer orders (Phase 2) | Phase 05 | TASK-WH-002 | Not Started |
| REQ-INV-006 | Stock counts and adjustments (Phase 2) | Phase 05 | TASK-WH-003 | Not Started |
| REQ-INV-007 | Batch/lot tracking (Phase 2) | Phase 05 | TASK-TRACK-001 | Not Started |
| REQ-INV-008 | Serial tracking (Phase 2) | Phase 05 | TASK-TRACK-002 | Not Started |
| REQ-INV-009 | Expiry alerts (Phase 2) | Phase 05 | TASK-TRACK-003 | Not Started |
| REQ-INV-010 | Removal strategies FIFO/LIFO/FEFO (Phase 2) | Phase 05 | TASK-COST-001 | Not Started |
| REQ-INV-011 | FIFO cost layers and valuation (Phase 2) | Phase 05 | TASK-COST-002 | Not Started |
| REQ-FIN-001 | Gap-free sequential document numbering | Phase 01 | TASK-FIN-001 | ✅ Complete |
| REQ-FIN-002 | Generalized payment (not order-coupled) | Phase 01 | TASK-FIN-002 | ✅ Complete |
| REQ-FIN-003 | Append-only financial ledgers (store credit, loyalty, due, payable) | Phase 01 | TASK-FIN-003–004 | ✅ Complete |
| REQ-FIN-004 | Credit notes as first-class financial documents | Phase 01 | TASK-FIN-005–006 | ✅ Complete |
| REQ-FIN-005 | Debit notes for purchase returns | Phase 01 | TASK-FIN-005–006 | ✅ Complete |
| REQ-FIN-006 | Credit limit enforcement | Phase 01 | TASK-FIN-007 | ✅ Complete |
| REQ-SUB-001 | Per-app subscriptions | Phase 01 | TASK-SUB-001 | ✅ Complete |
| REQ-TOG-001 | Feature toggle system | Phase 01 | TASK-TOG-001 | ✅ Implemented; org-level enforcement wired in Phase 3.1 (see Phase 3.1 closure notes for schema-context caveat) |
| REQ-POS-001 | Register and shift management | Phase 02 | TASK-POS-001–005 | ✅ Complete |
| REQ-POS-002 | POS checkout (scan, search, grid, split pay) | Phase 02 | TASK-POS-006–009, TASK-POSFE-002–009 | ✅ Complete |
| REQ-POS-003 | Sales return → credit note | Phase 02 | TASK-POS-010, TASK-POSFE-012 | ✅ Complete |
| REQ-POS-004 | Simple purchase entry | Phase 02 | TASK-POS-011–012, TASK-POSFE-013 | ✅ Complete |
| REQ-POS-005 | Purchase return → debit note | Phase 02 | TASK-POS-013, TASK-POSFE-013 | ✅ Complete |
| REQ-POS-006 | IRD/CBMS billing | Phase 02 | TASK-POS-015, TASK-POSFE-014 | ✅ Complete |
| REQ-POS-007 | POS reports and shift accountability | Phase 02 | TASK-POS-016, TASK-POSFE-014 | ✅ Complete |
| REQ-POS-008 | Configurable return policy | Phase 02 | TASK-POS-014 | ✅ Complete |
| REQ-POS-009 | Held/recalled carts | Phase 02 | TASK-POS-007, TASK-POS-009 | ✅ Complete |
| REQ-POS-010 | POS frontend — checkout, shift, reports, settings | Phase 02 | TASK-POSFE-001–016 | ✅ Complete |
| REQ-COM-001 | Order variant support | Phase 03 | TASK-COM-001 | ✅ Complete |
| REQ-COM-002 | Remove exchange type, credit-note returns | Phase 03 | TASK-COM-002–003 | ✅ Complete |
| REQ-COM-003 | Stock reservation in order lifecycle | Phase 03 | TASK-COM-004 | ✅ Complete |
| REQ-COM-004 | Storefront variant selectors | Phase 03 | TASK-COM-005–006, TASK-COMFE-003 | ✅ Complete |
| REQ-COM-005 | Storefront customer via Contact | Phase 03 | TASK-COM-007, TASK-COMFE-004 | ✅ Complete |
| REQ-COM-006 | Commerce dashboard evolution (sidebar, variant editor, contacts) | Phase 03 | TASK-COMFE-001–006 | ✅ Complete |
| REQ-APP-001 | App launcher and marketplace | Phase 03 | TASK-LAUNCH-001 | 🔧 In Progress (org switch pending) |
| REQ-APP-002 | Global search | Phase 03 | TASK-GLOBAL-001 | ✅ Complete |
| REQ-APP-003 | Guided setup wizards | Phase 03 | TASK-GLOBAL-003 | ✅ Complete |
| REQ-APP-004 | Notification bell | Phase 03 | TASK-GLOBAL-002 | ✅ Complete |
| REQ-NOT-001 | In-app notifications and configurable alerts | Phase 01 | TASK-NOT-001–002 | ✅ Complete |
| REQ-EVT-001 | Event system evolution (all domain events) | Phase 01 | TASK-EVT-001 | ✅ Complete |
| REQ-RBAC-001 | Full RBAC evolution (POS, finance, contacts, tracking, warehouses, CRM, IRD) | Phase 01 | TASK-RBAC-001 | ✅ Complete |
| REQ-INV-012 | Inventory app frontend | Phase 05 | TASK-INVFE-001–007 | Not Started |
| REQ-INV-013 | POS batch/serial at checkout | Phase 05 | TASK-POSADV-001 | Not Started |
| REQ-INV-014 | Inventory deactivation consolidation | Phase 05 | TASK-POSADV-002 | Not Started |
| REQ-PUR-001 | Full purchase orders and goods receiving | Phase 05 | TASK-PUR-001–003 | Not Started |
| REQ-PUR-002 | Warehouse-aware purchase returns | Phase 05 | TASK-PUR-004 | Not Started |
| REQ-CRM-001 | Leads and pipeline (Phase 3) | Phase 06 | TASK-CRM-001–002 | Not Started |
| REQ-CRM-002 | Activities (Phase 3) | Phase 06 | TASK-CRM-003 | Not Started |
| REQ-CRM-003 | Segmentation (Phase 3) | Phase 06 | TASK-CRM-004 | Not Started |
| REQ-CRM-004 | Customer 360 | Phase 06 | TASK-CRM-005 | Not Started |
| REQ-CRM-005 | Loyalty programme management | Phase 06 | TASK-CRM-006 | Not Started |
| REQ-CRM-006 | Supplier relationship view | Phase 06 | TASK-CRM-007 | Not Started |
| REQ-CRM-007 | CRM frontend | Phase 06 | TASK-CRMFE-001–006 | Not Started |
| REQ-SEC-001 | Three-check enforcement (activation + permission + toggle) | Phase 01 | TASK-TOG-001, TASK-RBAC-001 | ✅ Complete |
| REQ-SEC-002 | Tenant isolation | Phase 04 | TASK-HARD-002 | Not Started |
| REQ-SEC-003 | Audit trail for all financial/stock operations | Phase 01–02 | All finance and POS tasks | In Progress |
| REQ-DATA-001 | Append-only ledgers, never direct balance edits | Phase 01 | TASK-FIN-003–004 | ✅ Complete |
| REQ-DATA-002 | Idempotent, exactly-once effects | Phase 02 | TASK-POS-008 | Not Started |
| REQ-DATA-003 | No negative stock unless allowed | Phase 01 | TASK-INV-004 | ✅ Complete |
| REQ-DATA-004 | Immutable closed sessions and issued documents | Phase 02 | TASK-POS-003, TASK-FIN-005 | Not Started |
| REQ-FLOW-H | Inter-warehouse transfer end-to-end | Phase 06 | TASK-CRM-INT-005 | Not Started |
| REQ-FLOW-I | Selling a tracked product end-to-end | Phase 06 | TASK-CRM-INT-006 | Not Started |
| REQ-FLOW-J | Receiving with batch/serial end-to-end | Phase 06 | TASK-CRM-INT-007 | Not Started |

---

# RISK REGISTER

| Risk ID | Description | Affected Feature | Likelihood | Impact | Severity | Mitigation | Related Tasks |
|---|---|---|---|---|---|---|---|
| RISK-001 | Breaking existing Commerce during Phase 1 migrations | All Commerce | Medium | Critical | High | Additive-only migrations, full regression testing, feature flags | All Phase 01 migration tasks |
| RISK-002 | Data migration corrupts existing customer records | Contacts | Low | Critical | High | Run migration on staging copy first, dry-run mode, transaction rollback | TASK-CON-003 |
| RISK-003 | IRD/CBMS requirements change before launch | IRD billing | Medium | High | High | Confirm current requirements with IRD before building; design for config | TASK-POS-015 |
| RISK-004 | OrderReturn exchange→removal breaks existing data | Commerce returns | Low | Medium | Medium | Data migration: convert existing exchanges to return + separate sale | TASK-COM-002 |
| RISK-005 | Per-app subscription migration breaks billing | Subscriptions | Medium | High | High | Migrate existing subscriptions to commerce app; grandfather existing plans | TASK-SUB-001 |
| RISK-006 | POS performance under load (concurrent registers) | POS checkout | Low | High | Medium | Dedicated POS sale service, Redis cache for product lookup (Phase 3+) | TASK-POS-008 |
| RISK-007 | Scope creep in Phase 1 | All | High | Medium | Medium | Vision §17 defines exact scope; human reviews before each phase | All |
| RISK-008 | Inventory deactivation silently loses multi-warehouse stock | Subscription changes | Medium | Critical | High | Require explicit consolidation step before deactivation | TASK-POSADV-002 |
| RISK-009 | Concurrent document sequence generation creates gaps | IRD billing, invoicing | Medium | High | High | SELECT FOR UPDATE in document-number service | TASK-FIN-001 |
| RISK-010 | Weight-scale browser compatibility issues | POS weighed items | Medium | Medium | Medium | Provide manual weight entry fallback; test across devices | TASK-VAR-003 |

---

# UNRESOLVED DECISIONS

| Decision ID | Description | Affected Tasks | Requires |
|---|---|---|---|
| DEC-001 | Whether Commerce must issue VAT bills through the same IRD numbering engine | TASK-POS-015 | Product owner decision |
| DEC-002 | Current CBMS API version, endpoints, and field list | TASK-POS-015 | Nepal tax consultant / IRD confirmation |
| DEC-003 | IRD billing-software vendor approval process | TASK-POS-015 | IRD confirmation |
| DEC-004 | Whether purchase-side data must also be posted to CBMS in real time | TASK-POS-015 | IRD confirmation |
| DEC-005 | Offline period handling and deadline for late CBMS sync | TASK-POS-015 | IRD confirmation |
| DEC-006 | Weight-scale integration: Phase 1 or Phase 2 | TASK-VAR-003, TASK-POSFE-002 | Product owner — depends on first target customers |

---

# PLANNING REPORT

| Metric | Count |
|---|---|
| Total phases | 6 |
| Total modules | 27 |
| Total implementation tasks | 148 |
| Total subtasks | ~460 |
| Critical dependencies | Phase 01 blocks all other phases; Contact model blocks POS and CRM; Finance module blocks POS returns and Commerce returns |
| Critical risks | RISK-001 (Commerce breakage), RISK-003 (IRD requirements), RISK-005 (subscription migration) |
| Unresolved decisions | 6 (all IRD-related or product owner decisions) |
| Recommended starting point for Phase 02 | TASK-POS-001, TASK-POS-006, TASK-POS-007, TASK-POS-011, TASK-POS-014 (these have no inter-dependencies within Phase 02) |
| Phase 02 and 03 can run in parallel | Phase 03 depends only on Phase 01 (not Phase 02). POS and Commerce work streams can proceed concurrently. |

---

*Last updated: 2026-12-16*
*Aligned with: BusinessEngine — Product Vision.md and ARCHITECTURE_PLAN.md*
