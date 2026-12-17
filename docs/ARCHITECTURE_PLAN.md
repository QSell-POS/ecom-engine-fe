# EcomEngine — Architecture Plan (CTO Technical Blueprint)

> **Audience:** AI coding agents and human developers.
> **Scope:** Backend + Frontend architecture for evolving EcomEngine from a Commerce platform into a multi-app ecosystem (Commerce, POS, Inventory, CRM).
> **Authority:** This document is subordinate to `BusinessEngine — Product Vision.md`. If the two conflict, the Vision document wins.

---

## 1. Current Architecture Assessment (Verified by Code Audit)

### What Exists Today

```
ecom-engine-be/                          # NestJS monorepo (npm workspaces)
├── apps/core-service/                   # Single NestJS app — ALL business logic
│   └── src/
│       ├── common/                      # BaseEntity (uuid PK, createdAt, updatedAt), filters, security
│       ├── database/                    # TypeORM data sources (base + tenant), migrations, scripts
│       ├── entities/                    # TypeORM entities split by schema
│       │   ├── public/                  # Cross-tenant: Tenant, Shop, Country, AdminRole, AdminUser,
│       │   │                            #   ApiKey, PlatformAdmin, SubscriptionPlan, PlanPrice,
│       │   │                            #   PlanEntitlement, TenantSubscription, TenantUsageCounter,
│       │   │                            #   PlatformTransaction, Subdomain, ChatIntegration,
│       │   │                            #   ChatPendingSelection
│       │   └── tenant/                  # Per-tenant: Product, ProductMedia, Inventory, InventoryBatch,
│       │                                #   InventoryTransaction, Order, OrderItem, OrderReturn,
│       │                                #   OrderReturnItem, OrderStatusHistory, Payment,
│       │                                #   PaymentAuditLog, BillingInfo, StorePaymentConfig,
│       │                                #   Customer, Address, Cart, CartItem, Review, Wishlist,
│       │                                #   Discount, DiscountRedemption, DiscountTarget,
│       │                                #   DeliveryRate, MediaAsset, Tag, Brand, Category,
│       │                                #   StoreProfile, ChatConversation, ChatConversationEvent,
│       │                                #   ChatMessage
│       ├── guards/                      # TenantJwt, CustomerJwt, ApiKey, TenantGuard,
│       │                                #   PlatformJwt, EntitlementGuard
│       ├── middleware/                  # Idempotency
│       └── modules/                    # 23 NestJS modules:
│                                        #   address, analytics, api, brand, cart, category,
│                                        #   customer, delivery, discount, inventory, media,
│                                        #   order, payment, platform-admin, products, rbac,
│                                        #   reviews, seed, socialchat, subscription, tenant,
│                                        #   theme, wishlist
└── packages/
    ├── common/                          # Logger, config, constants, pipes, errors
    ├── events/                          # Event topics + types (order, payment, inventory, tenant)
    └── tenant/                          # Schema switcher, provisioner, tenant context, decorators

ecom-engine-fe/                          # Next.js 16 app (React 19)
└── src/
    ├── app/
    │   ├── (auth)/                      # Login, register
    │   ├── (dashboard)/                 # Admin panel: 20+ pages (products, orders, inventory, etc.)
    │   │                                #   settings/ has: account, audit-log, demo-data, payments,
    │   │                                #   roles, staff, store-address, subscription
    │   ├── (editor)/                    # Theme editor
    │   ├── (storefront)/                # Customer-facing store + preview (full shopping experience)
    │   ├── (superadmin)/                # Platform admin: plans, tenants, seed
    │   └── api/                         # API proxy routes
    ├── components/                      # 57 shadcn/ui primitives + 26 domain component directories:
    │                                    #   api-key, auth, brand, category, chat, common, customer,
    │                                    #   dashboard, data-grid, delivery-rate, discount, inventory,
    │                                    #   media, order, payment, product, returns, review, seed,
    │                                    #   settings, staff, storefront, subscription, theme-editor,
    │                                    #   themes, ui
    ├── hooks/                           # use-mobile.ts (single hook)
    └── lib/
        ├── api/                         # 24 API client directories: api-key, auth, brand, category,
        │                                #   chat, customer, delivery-rate, discount, inventory,
        │                                #   media-library, order, payment, payment-settings, product,
        │                                #   rbac, returns, review, seed, shared, shop, store-domain,
        │                                #   storefront, subscription, theme
        ├── constants/
        ├── data-grid/                   # Generic data grid library
        ├── storefront/                  # Storefront HTTP + mock
        └── theme-engine/               # Theme rendering
```

### Key Technical Facts (Verified)

| Aspect | Current State |
|--------|--------------|
| **Multi-tenancy** | Schema-per-tenant PostgreSQL (tenant package handles schema switching) |
| **Auth** | JWT-based: TenantJwt (admin/staff), CustomerJwt (storefront), ApiKey (external), PlatformJwt (superadmin), EntitlementGuard (subscription check) |
| **ORM** | TypeORM with append-only `InventoryTransaction` ledger |
| **Inventory** | 1:1 with Product (single location). Batch-based FIFO with `Inventory`, `InventoryBatch`, `InventoryTransaction`. No warehouse, no variant-level stock. |
| **Orders** | Full lifecycle with `OrderChannel` enum: `facebook`, `instagram`, `whatsapp`, `e_commerce`, `pos`, `manual` |
| **Returns** | `OrderReturn` with types: `return_refund`, `exchange`. Has replacement fields (conflicts with Vision — Vision says no combined exchange flow). |
| **Payments** | **Order-coupled** — `Payment.orderId` is required. Nepal gateways: eSewa, Khalti (configured), IME Pay, ConnectIPS, Fonepay, PrabhuPay (in enum). PaymentAuditLog is append-only. |
| **RBAC** | 16 modules × actions with preset roles: administrator, store_manager, support_agent, inventory_clerk. Module:action with wildcards and deny overrides. |
| **Product** | Has `attributes` (JSONB `ProductAttribute[]`) but these are **display-only**. NO separate variant entities. SKU and barcode are on Product, not per-variant. |
| **Customer** | Doubles as storefront auth (has password, email login) AND business contact. 6 relations: orders, carts, reviews, wishlists, addresses, billingInfos. No supplier concept. |
| **Subscription** | **One subscription per tenant** (TenantSubscription has unique tenantId). NOT per-app as Vision requires. Plans have flexible entitlements (numeric/boolean/multi_select/tier). |
| **Frontend** | React 19, Next.js 16, shadcn/ui (57 primitives), TanStack Query 5 + Table 9, Zustand 5, Recharts 3, react-hook-form 7 + Zod 4, Framer Motion, Socket.io, dnd-kit |
| **Events** | @nestjs/event-emitter (in-process): order, payment, inventory, tenant topics |

### Enums (Verified)

| Enum | Values |
|------|--------|
| **OrderChannel** | `facebook`, `instagram`, `whatsapp`, `e_commerce`, `pos`, `manual` |
| **OrderStatus** | `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`, `refunded` |
| **PaymentStatus** | `pending`, `authorized`, `captured`, `failed`, `refunded`, `partially_refunded`, `cancelled` |
| **PaymentMethod** | `cash`, `cod`, `bank_transfer`, `card`, `esewa`, `khalti`, `ime_pay`, `connect_ips`, `fonepay`, `prabhu_pay`, `other` |
| **InventoryTransactionType** | `initial`, `purchase`, `purchase_return`, `sale`, `customer_return`, `reserve`, `release`, `adjustment_in`, `adjustment_out`, `damage`, `stock_count` |
| **OrderReturnType** | `return_refund`, `exchange` |
| **OrderReturnStatus** | `requested`, `approved`, `rejected`, `completed`, `cancelled` |

### Strengths to Preserve

1. **InventoryTransaction is already append-only** — this IS the stock movement ledger (Vision Section 05.5). Extend it, don't replace it.
2. **OrderChannel.POS already exists** — the Order entity was designed to handle POS sales.
3. **RBAC is well-designed** — module:action pattern with wildcard expansion and deny overrides.
4. **Batch-based FIFO** — InventoryBatch tracks received/remaining quantities with cost prices (aligns with Vision Section 05.8 cost layers).
5. **Idempotency middleware** — protects against duplicate requests (Vision Section 15).
6. **Snapshot pattern** — OrderItem stores price/name/SKU/attributes snapshots. Payment stores raw gateway response.
7. **EntitlementGuard** — flexible plan entitlement checking already exists.
8. **PaymentAuditLog** — append-only audit trail for payment events.

### Gaps That Must Be Filled

| Gap | Vision Reference | Impact | Phase |
|-----|-----------------|--------|-------|
| No Product Variant entity (attributes are display-only JSONB) | §04 | Cannot track SKU/stock/price per variant | Phase 1 |
| No Contact/Supplier model | §08.1 | POS customer/supplier workflows blocked | Phase 1 |
| No POS module (register, shift, checkout, cash management) | §06 | Entire POS app blocked | Phase 1 |
| No credit note / debit note entities | §06.4 | Returns cannot create proper financial documents | Phase 1 |
| No generalized payment (Payment.orderId is required) | §10 | Cannot pay against POS sales, purchases, store credit | Phase 1 |
| No document sequential numbering | §06.7 | IRD billing impossible; no invoice/credit note numbers | Phase 1 |
| No store credit / loyalty / customer due / supplier payable ledgers | §10.1 | Financial balances blocked | Phase 1 |
| No IRD/CBMS billing integration | §06.7 | Cannot legally sell in Nepal (VAT-registered) | Phase 1 |
| No simple purchase entry | §09.1 | POS supplier purchase workflow blocked | Phase 1 |
| OrderReturn has `exchange` type with replacement fields | §06.4 | Vision says no combined exchange — replacement is a separate sale | Phase 1 (fix) |
| Subscription is per-tenant, not per-app | §12.1 | Cannot price/subscribe apps independently | Phase 1 |
| No Warehouse entity (Inventory is 1:1 with Product) | §05.10 | Cannot assign stock to locations/registers | Phase 2 |
| No transfer orders | §05.11 | No inter-warehouse stock movement | Phase 2 |
| No stock count / adjustment workflow entities | §05.12 | No formal count process | Phase 2 |
| No batch/serial/expiry tracking toggle per product | §05.6 | Cannot enable tracking modes | Phase 2 |
| No removal strategy configuration (FIFO/LIFO/FEFO) | §05.7 | Cannot configure picking strategies | Phase 2 |
| No feature toggle system | §14 | Cannot progressively enable advanced features | Phase 1 |
| No CRM (leads, pipeline, activities) | §08 | CRM app blocked | Phase 3 |
| No app launcher / marketplace | §12.4 | No app switching UX | Phase 1 |
| No notification/alert infrastructure | §06.5b, §13 | Auto-send shift reports, configurable alerts blocked | Phase 1 |
| No credit limit enforcement | §10.3, §14 | Cannot warn/block credit sales above limit | Phase 1 |
| No stock reservation service | §05.1, §07.3 | Commerce orders cannot reserve stock | Phase 1 |
| No global search / "+ New" | §03 | Cross-entity search and quick creation missing | Phase 1 |
| No guided setup wizards | §03 | First-time setup and app activation UX missing | Phase 1 |
| No weighed item support | §04 | Price-per-unit weight items blocked in POS | Phase 1 |
| No duplicate contact detection service | §08.1 | Duplicate contacts created silently | Phase 1 |
| No shift owner review workflow | §06.5b | Cannot accept/record shortage/write off mismatches | Phase 1 |
| No explain-difference computation | §06.5b | Cannot flag likely causes of cash discrepancy | Phase 1 |
| No report PDF/Excel export | §06.5b | Cannot export shift, cash, discrepancy reports | Phase 1 |
| No Inventory deactivation consolidation | §12.3 | Multi-warehouse stock silently lost on deactivation | Phase 1 |
| No tracking-setup flow for existing stock | §14 | Enabling batch/serial on stocked product loses data | Phase 1 |

---

## 2. Architecture Decision: Modular Monolith

### Why Modular Monolith

1. **NestJS already supports it** — modules with explicit imports/exports = domain boundaries.
2. **Schema-per-tenant PostgreSQL** — ACID transactions across modules are trivial (same DB connection).
3. **Team size** — a small team cannot afford microservice operational overhead.
4. **Odoo's proven path** — Odoo serves 12M+ users as a modular monolith. Zoho started the same way.
5. **Migration path** — any module can be extracted to a service later by replacing direct imports with events/HTTP.

### What We Take from Enterprise Platforms (Vision §01)

| From | Lesson |
|------|--------|
| **Odoo** | Module dependency graph, append-only stock moves, credit notes as first-class documents, POS as built-in module |
| **Zoho** | Separate app UX per domain (Books, Inventory, POS) but shared contacts and products; per-app subscriptions |
| **Shopify** | Product → Variant → InventoryLevel model, channel-based order attribution |
| **Microsoft Dynamics** | Document numbering sequences, tax snapshot at transaction time |
| **ERPNext** | Stock ledger entry pattern (what we already have with InventoryTransaction) |

---

## 3. Proposed Backend Architecture

### Module Ownership Map (Aligned with Vision §02)

The Vision defines four apps — Commerce, POS, Inventory, CRM — each owning specific capabilities. Backend modules serve these apps. Some modules are **shared foundation** used by multiple apps; others belong to a specific app's domain.

```
┌─────────────────────────────────────────────────────────────────────────┐
│  APP OWNERSHIP → MODULE MAPPING                                        │
│                                                                        │
│  SHARED FOUNDATION (used by all apps)                                  │
│    contact/     — Unified Contact + CustomerProfile + SupplierProfile  │
│    product/     — Shared catalogue + variants + attributes             │
│    inventory/   — Stock records, batches, transactions                 │
│    finance/     — Payments, ledgers, credit/debit notes, sequences     │
│    subscription/ — Per-app subscriptions + entitlements + toggles      │
│                                                                        │
│  COMMERCE APP (existing, evolve)                                       │
│    order/       — Online orders, order lifecycle                       │
│    cart/        — Shopping cart                                         │
│    discount/    — Discount codes + promotions                          │
│    delivery/    — Shipping rates                                       │
│    theme/       — Storefront themes                                    │
│    storefront controllers in order/cart/product                        │
│                                                                        │
│  POS APP (new, Phase 1)                                                │
│    pos/         — Register, shift, POS sale, checkout, cash mgmt,      │
│                   sales returns, purchase returns, credit/debit notes,  │
│                   simple purchase entry, IRD/CBMS billing, receipts    │
│                                                                        │
│  INVENTORY APP (new, Phase 2)                                          │
│    warehouse/   — Warehouses, transfers, counts, adjustments           │
│    purchase/    — Full purchase orders, goods receipts, receiving       │
│                                                                        │
│  CRM APP (new, Phase 3)                                                │
│    crm/         — Leads, pipeline, activities, segmentation,           │
│                   loyalty programme management, Customer 360           │
│                                                                        │
│  PLATFORM (existing, evolve)                                           │
│    tenant/      — Tenant management                                    │
│    platform-admin/ — Superadmin                                        │
│    rbac/        — Roles and permissions                                │
│    api/         — API key management                                   │
│                                                                        │
│  SUPPORTING (existing, keep)                                           │
│    brand/ category/ media/ reviews/ wishlist/ socialchat/ seed/        │
│    analytics/ address/                                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### Folder Structure

```
ecom-engine-be/
├── apps/
│   └── core-service/
│       └── src/
│           ├── common/                           # Cross-cutting (KEEP + reorganize)
│           │   ├── entities/
│           │   │   └── base.entity.ts            # UUID PK, timestamps (KEEP AS-IS)
│           │   ├── guards/                       # Auth guards (MOVE from src/guards/)
│           │   ├── filters/
│           │   ├── decorators/
│           │   ├── interceptors/
│           │   └── utils/
│           │
│           ├── database/                         # Data sources, migrations, scripts (KEEP AS-IS)
│           │   ├── migrations/
│           │   │   ├── base/
│           │   │   └── tenant/
│           │   └── scripts/
│           │
│           ├── modules/
│           │   │
│           │   │  ── SHARED FOUNDATION (Phase 1) ──────────────────────
│           │   │
│           │   ├── contact/                      # NEW: Unified Contact (Vision §08.1)
│           │   │   ├── entities/
│           │   │   │   ├── contact.entity.ts              # Identity: name, phone, email, type(person/business),
│           │   │   │   │                                  #   roles[] (customer/supplier/lead), tags, addresses,
│           │   │   │   │                                  #   notes, assignedOwner, communicationPreferences,
│           │   │   │   │                                  #   marketingConsent
│           │   │   │   ├── customer-profile.entity.ts     # FK to Contact + FK to existing Customer (bridge)
│           │   │   │   │                                  #   Storefront-specific: password, email login,
│           │   │   │   │                                  #   isEmailVerified, lastLoginAt
│           │   │   │   └── supplier-profile.entity.ts     # FK to Contact. Supplier-specific fields.
│           │   │   ├── dto/
│           │   │   ├── contact.service.ts
│           │   │   ├── contact-duplicate.service.ts   # NEW: Duplicate detection (Vision §08.1).
│           │   │   │                                  #   Match by phone (normalized) and email.
│           │   │   │                                  #   Score candidates: exact phone > exact email >
│           │   │   │                                  #   fuzzy name + phone prefix. Returns ranked
│           │   │   │                                  #   matches with confidence. Used by quick-create
│           │   │   │                                  #   (POS, Commerce) and full create (CRM).
│           │   │   │                                  #   Merge: re-parent all FKs (orders, invoices,
│           │   │   │                                  #   ledger entries, addresses) to survivor contact,
│           │   │   │                                  #   soft-delete merged contact, log merge event.
│           │   │   ├── contact.controller.ts
│           │   │   └── contact.module.ts
│           │   │
│           │   ├── product/                      # EVOLVE: Add Variants (Vision §04)
│           │   │   ├── entities/
│           │   │   │   ├── product.entity.ts               # Existing — becomes parent/template.
│           │   │   │   │                                   #   Shared: name, description, category, brand,
│           │   │   │   │                                   #   images, tax config, unit of measure, type
│           │   │   │   │                                   #   (simple/variable/service), isActive.
│           │   │   │   │                                   #   Weighed items (Vision §04): isWeighed (boolean),
│           │   │   │   │                                   #   pricePerUnit (decimal, nullable),
│           │   │   │   │                                   #   weightUnit (kg/g/lb, nullable).
│           │   │   │   │                                   #   App extensions: posAvailable, posFavourite,
│           │   │   │   │                                   #   storefrontVisible, storefrontDescription, seoFields,
│           │   │   │   │                                   #   reorderLevel, trackingMode (none/batch/serial).
│           │   │   │   ├── product-variant.entity.ts       # NEW: Per-variant SKU (unique), barcode (unique),
│           │   │   │   │                                   #   sellingPrice override, costPrice override,
│           │   │   │   │                                   #   weight/dimensions, image, status, reorderThreshold.
│           │   │   │   │                                   #   Inherits parent values when not overridden.
│           │   │   │   │                                   #   Stock tracked per variant.
│           │   │   │   ├── product-attribute.entity.ts     # NEW: Attribute definitions (Color, Size, Material,
│           │   │   │   │                                   #   org-defined). Per product.
│           │   │   │   ├── product-attribute-value.entity.ts # NEW: Attribute values (Red, Blue, S, M, L).
│           │   │   │   └── product-media.entity.ts         # Existing
│           │   │   ├── dto/
│           │   │   ├── product.service.ts
│           │   │   ├── variant.service.ts         # NEW
│           │   │   ├── product.controller.ts
│           │   │   └── product.module.ts
│           │   │
│           │   ├── inventory/                    # EVOLVE: Variant-aware, warehouse-ready
│           │   │   ├── entities/
│           │   │   │   ├── inventory.entity.ts             # MODIFY: Change from 1:1 Product to
│           │   │   │   │                                   #   productId + productVariantId (nullable) +
│           │   │   │   │                                   #   warehouseId (nullable Phase 1, required Phase 2).
│           │   │   │   │                                   #   quantityOnHand, quantityReserved (denormalized cache).
│           │   │   │   ├── inventory-batch.entity.ts       # MODIFY: add warehouseId, expiryDate,
│           │   │   │   │                                   #   productVariantId, manufacturingDate,
│           │   │   │   │                                   #   supplierId (FK to Contact).
│           │   │   │   │                                   #   = Cost layer (Vision §05.8).
│           │   │   │   ├── inventory-transaction.entity.ts # MODIFY: add warehouseId, productVariantId,
│           │   │   │   │                                   #   batchNumber, serialNumber,
│           │   │   │   │                                   #   sourceWarehouseId, destinationWarehouseId (transfers).
│           │   │   │   │                                   #   Existing types + new: transfer_out, transfer_in,
│           │   │   │   │                                   #   opening_stock, expired, scrap.
│           │   │   │   │                                   #   APPEND-ONLY. This IS the movement ledger (§05.5).
│           │   │   │   └── serial-number.entity.ts         # NEW (Phase 2): Unique per product/variant.
│           │   │   │                                       #   Status: in_stock/sold/returned/scrapped/repair.
│           │   │   │                                       #   Links to sale, customer, batch, warranty.
│           │   │   ├── dto/
│           │   │   ├── inventory.service.ts
│           │   │   ├── reservation.service.ts      # NEW: Stock reservation for Commerce orders
│           │   │   │                               #   (Vision §05.1, §07.3). Reserve on order
│           │   │   │                               #   placement, release on cancel/expiry,
│           │   │   │                               #   convert to deduction on fulfilment.
│           │   │   │                               #   Idempotent: same orderId+itemId = no-op.
│           │   │   │                               #   Prevents negative available (not on-hand).
│           │   │   ├── removal-strategy.service.ts # NEW: FIFO/LIFO/FEFO/Manual selection (Phase 2)
│           │   │   ├── tracking-setup.service.ts   # NEW: Enable tracking on existing stock
│           │   │   │                               #   (Vision §14 toggle rules). Guides user to
│           │   │   │                               #   assign existing quantity to a batch or enter
│           │   │   │                               #   serials so quantities stay correct. Never
│           │   │   │                               #   silently creates or loses stock.
│           │   │   ├── inventory.controller.ts
│           │   │   └── inventory.module.ts
│           │   │
│           │   ├── finance/                      # NEW: Shared financial foundation (Vision §10)
│           │   │   ├── entities/
│           │   │   │   ├── payment-transaction.entity.ts   # Generalized: referenceType (order/pos_sale/
│           │   │   │   │                                   #   purchase/credit_note/store_credit/due_payment)
│           │   │   │   │                                   #   + referenceId. Method, amount, status, gateway,
│           │   │   │   │                                   #   transactionId, rawResponse, paidAt.
│           │   │   │   │                                   #   Replaces order-coupled Payment for new flows.
│           │   │   │   ├── payment-allocation.entity.ts    # Links payments to invoices/bills/balances
│           │   │   │   ├── document-sequence.entity.ts     # Sequential numbering per document type per
│           │   │   │   │                                   #   fiscal year. Supports BS (Bikram Sambat) for
│           │   │   │   │                                   #   Nepal IRD. No gaps, no reuse.
│           │   │   │   ├── credit-note.entity.ts           # Vision §06.4: sequential number, references
│           │   │   │   │                                   #   original sale/bill, reason, line items,
│           │   │   │   │                                   #   tax split (taxable/exempt/zero-rated),
│           │   │   │   │                                   #   settlement (refund/store_credit/due_reduction),
│           │   │   │   │                                   #   irdSyncStatus, restockDecisions[].
│           │   │   │   │                                   #   Immutable after creation.
│           │   │   │   ├── credit-note-item.entity.ts      # NEW: Per-line: product/variant, quantity, reason,
│           │   │   │   │                                   #   restockDecision (return_to_stock/not_restockable/
│           │   │   │   │                                   #   damaged_scrap), batch/serial if tracked.
│           │   │   │   ├── debit-note.entity.ts            # Vision §06.4: sequential number, references
│           │   │   │   │                                   #   original purchase, supplier, reason, line items,
│           │   │   │   │                                   #   settlement (reduce_payable/supplier_credit/
│           │   │   │   │                                   #   refund_received). Immutable.
│           │   │   │   ├── debit-note-item.entity.ts       # Per-line items for debit note.
│           │   │   │   ├── tax-snapshot.entity.ts          # Tax rules at transaction time
│           │   │   │   ├── store-credit-ledger.entity.ts   # Append-only: earned/spent/adjusted/reversed +
│           │   │   │   │                                   #   source document. Balance = sum of entries.
│           │   │   │   ├── loyalty-ledger.entity.ts        # Append-only: earned/redeemed/adjusted/reversed/
│           │   │   │   │                                   #   expired + source document.
│           │   │   │   ├── customer-due-ledger.entity.ts   # Append-only: charged/paid/adjusted + source.
│           │   │   │   │                                   #   Balance = customer owes business.
│           │   │   │   └── supplier-payable-ledger.entity.ts # Append-only: billed/paid/adjusted + source.
│           │   │   │                                       #   Balance = business owes supplier.
│           │   │   ├── dto/
│           │   │   ├── payment.service.ts         # Generalized payment service
│           │   │   ├── ledger.service.ts          # All ledger operations (§10.1–10.3)
│           │   │   ├── document-number.service.ts # Sequence generation (gap-free, BS support)
│           │   │   ├── credit-note.service.ts     # Credit note lifecycle
│           │   │   ├── debit-note.service.ts      # Debit note lifecycle
│           │   │   ├── credit-limit.service.ts    # NEW: Credit limit enforcement (Vision §10.3, §14).
│           │   │   │                              #   Configurable at org level (global default) and
│           │   │   │                              #   per customer (override). Toggle: off by default.
│           │   │   │                              #   On credit sale: check balance + this sale ≤ limit.
│           │   │   │                              #   Behaviour: warn or block per org config.
│           │   │   │                              #   Permission-gated: only permitted roles can
│           │   │   │                              #   override a limit warning.
│           │   │   ├── finance.controller.ts
│           │   │   └── finance.module.ts
│           │   │
│           │   │  ── COMMERCE APP (Existing, Evolved) ─────────────────
│           │   │
│           │   ├── order/                        # EVOLVE: variant-aware, use shared finance
│           │   │   ├── entities/
│           │   │   │   ├── order.entity.ts                # ADD: productVariantId on items.
│           │   │   │   │                                  #   Make shipping fields nullable (POS doesn't use).
│           │   │   │   │                                  #   Separate payment status from fulfilment (§07.5).
│           │   │   │   ├── order-item.entity.ts           # ADD: productVariantId, variantNameSnapshot
│           │   │   │   ├── order-return.entity.ts         # MODIFY: Remove `exchange` type. Returns produce
│           │   │   │   │                                  #   credit notes only. A replacement is a new sale.
│           │   │   │   │                                  #   Remove replacementProductId/replacementValue fields.
│           │   │   │   └── order-return-item.entity.ts    # MODIFY: Remove replacement fields.
│           │   │   ├── dto/
│           │   │   ├── order.service.ts
│           │   │   ├── order.controller.ts
│           │   │   └── order.module.ts
│           │   │
│           │   ├── cart/                         # KEEP (add variant support)
│           │   ├── discount/                     # KEEP AS-IS
│           │   ├── delivery/                     # KEEP AS-IS
│           │   │
│           │   │  ── POS APP (New, Phase 1) ───────────────────────────
│           │   │  Vision §06: POS owns checkout, payments, sales returns,
│           │   │  purchase returns, credit/debit notes, register sessions,
│           │   │  simple purchase entry, simple dues/payables, IRD billing.
│           │   │
│           │   ├── pos/                          # NEW: Point of Sale
│           │   │   ├── entities/
│           │   │   │   ├── register.entity.ts            # Physical/virtual POS terminal.
│           │   │   │   │                                 #   Name, warehouseId (assigned warehouse),
│           │   │   │   │                                 #   isActive, paymentMethods[], receiptConfig.
│           │   │   │   ├── shift.entity.ts               # Vision §06.5/06.5b: Staff session.
│           │   │   │   │                                 #   registerId, staffId, startTime, endTime,
│           │   │   │   │                                 #   openingBalance, closingBalance,
│           │   │   │   │                                 #   expectedCash (derived), countedCash,
│           │   │   │   │                                 #   discrepancy, discrepancyStatus
│           │   │   │   │                                 #   (matched/over/short),
│           │   │   │   │                                 #   staffReason, reviewStatus
│           │   │   │   │                                 #   (pending_review/accepted/shortage_recorded/
│           │   │   │   │                                 #   written_off/adjusted),
│           │   │   │   │                                 #   reviewedBy, reviewNote, reviewedAt,
│           │   │   │   │                                 #   blindClosing (boolean toggle),
│           │   │   │   │                                 #   previousShiftCarryOver,
│           │   │   │   │                                 #   openingDifference, openingDifferenceReason.
│           │   │   │   │                                 #   IMMUTABLE after close.
│           │   │   │   ├── shift-cash-event.entity.ts    # Vision §06.5b: Cash movements during shift.
│           │   │   │   │                                 #   shiftId, type (cash_in/cash_out/cash_drop/
│           │   │   │   │                                 #   cash_refund/opening_float),
│           │   │   │   │                                 #   amount, reason/category, staffId,
│           │   │   │   │                                 #   timestamp, note.
│           │   │   │   │                                 #   cash_drop = cash moved to safe/bank.
│           │   │   │   ├── pos-sale.entity.ts            # POS-specific sale metadata (wraps Order).
│           │   │   │   │                                 #   orderId (FK, channel='pos'), shiftId,
│           │   │   │   │                                 #   registerId, receiptNumber, contactId,
│           │   │   │   │                                 #   billNumber (sequential, IRD),
│           │   │   │   │                                 #   billNumberBS (Bikram Sambat),
│           │   │   │   │                                 #   fiscalYear, irdSyncStatus
│           │   │   │   │                                 #   (pending/synced/failed),
│           │   │   │   │                                 #   irdSyncError, irdSyncAttempts,
│           │   │   │   │                                 #   isLocked (true after issue, never unlocked),
│           │   │   │   │                                 #   printCount, taxableAmount, vatAmount,
│           │   │   │   │                                 #   exemptAmount, zeroRatedAmount,
│           │   │   │   │                                 #   buyerName, buyerPan.
│           │   │   │   ├── pos-purchase.entity.ts        # NEW: Simple purchase entry (Vision §09.1).
│           │   │   │   │                                 #   supplierId (FK to Contact), shiftId,
│           │   │   │   │                                 #   items[], totalAmount,
│           │   │   │   │                                 #   paymentStatus (paid/partially_paid/unpaid),
│           │   │   │   │                                 #   billReference, date.
│           │   │   │   │                                 #   No warehouses, no lots, no serials.
│           │   │   │   ├── pos-purchase-item.entity.ts   # purchaseId, productId, productVariantId,
│           │   │   │   │                                 #   quantity, costPrice, sellingPrice.
│           │   │   │   ├── held-cart.entity.ts           # Vision §06.1: Hold/recall cart.
│           │   │   │   │                                 #   shiftId, registerId, items (JSONB),
│           │   │   │   │                                 #   contactId, note, heldAt.
│           │   │   │   └── return-policy.entity.ts       # Vision §06.4: Configurable return policy.
│           │   │   │                                     #   returnWindowDays, permittedRefundMethods[],
│           │   │   │                                     #   managerApprovalAboveAmount, requireReceipt.
│           │   │   ├── dto/
│           │   │   ├── pos-sale.service.ts        # Fast checkout: wraps order creation
│           │   │   ├── pos-return.service.ts      # Sales return → credit note (Vision §06.4)
│           │   │   ├── pos-purchase.service.ts    # Simple purchase entry
│           │   │   ├── pos-purchase-return.service.ts # Purchase return → debit note (Vision §06.4)
│           │   │   ├── register.service.ts
│           │   │   ├── shift.service.ts           # Open/close, expected cash math, blind closing
│           │   │   ├── shift-review.service.ts    # NEW: Owner review workflow (Vision §06.5b).
│           │   │   │                              #   For each mismatch: accept (with reason),
│           │   │   │                              #   request explanation from staff, record as
│           │   │   │                              #   staff-responsible shortage, write off, or
│           │   │   │                              #   post documented adjustment. Each decision
│           │   │   │                              #   logged with who decided and when.
│           │   │   ├── explain-difference.service.ts # NEW: Explain difference view (Vision §06.5b).
│           │   │   │                              #   Computes line-by-line breakdown of expected
│           │   │   │                              #   cash. Flags likely causes from data: cash
│           │   │   │                              #   refunds, returns, credit notes, cancelled
│           │   │   │                              #   bills, cash-out/in/drops, manual discounts,
│           │   │   │                              #   price overrides, voided items, held carts
│           │   │   │                              #   never completed, due/supplier payments in
│           │   │   │                              #   cash, payment method changes, unusual-time
│           │   │   │                              #   entries, opening difference from previous
│           │   │   │                              #   shift, rounding.
│           │   │   ├── supplier-payment.service.ts # NEW: Record supplier payment during shift
│           │   │   │                              #   (Vision §06.5b, §09.1). Cash supplier
│           │   │   │                              #   payments reduce expected cash in register.
│           │   │   ├── held-cart.service.ts       # Hold/recall
│           │   │   ├── ird.service.ts             # Vision §06.7: CBMS real-time reporting,
│           │   │   │                              #   retry queue, sync status tracking
│           │   │   ├── ird-sync.controller.ts     # Sync monitor, retry endpoints
│           │   │   ├── pos.controller.ts
│           │   │   └── pos.module.ts
│           │   │
│           │   │  ── INVENTORY APP (New, Phase 2) ─────────────────────
│           │   │
│           │   ├── warehouse/                    # NEW: Warehouse management (Vision §05.10–05.12)
│           │   │   ├── entities/
│           │   │   │   ├── warehouse.entity.ts           # Name, address, zones/bins (optional),
│           │   │   │   │                                 #   isDefault, isActive.
│           │   │   │   ├── transfer-order.entity.ts      # Vision §05.11: source → destination,
│           │   │   │   │                                 #   status (draft/confirmed/in_transit/
│           │   │   │   │                                 #   partially_received/received/cancelled),
│           │   │   │   │                                 #   approvalRequired (toggle).
│           │   │   │   ├── transfer-order-item.entity.ts # product/variant, quantity, batch/serial,
│           │   │   │   │                                 #   receivedQuantity, discrepancy.
│           │   │   │   ├── stock-count.entity.ts         # Vision §05.12: warehouse, status,
│           │   │   │   │                                 #   type (full/cycle), createdBy, approvedBy.
│           │   │   │   ├── stock-count-item.entity.ts    # product/variant, expected, counted,
│           │   │   │   │                                 #   variance, reasonCode.
│           │   │   │   └── stock-adjustment.entity.ts    # Reason code, before/after, approvedBy.
│           │   │   ├── dto/
│           │   │   ├── warehouse.service.ts
│           │   │   ├── transfer.service.ts
│           │   │   ├── stock-count.service.ts
│           │   │   ├── warehouse.controller.ts
│           │   │   └── warehouse.module.ts
│           │   │
│           │   ├── purchase/                     # NEW: Full purchasing (Vision §09, Phase 2)
│           │   │   ├── entities/
│           │   │   │   ├── purchase-order.entity.ts      # Supplier (FK to Contact), status,
│           │   │   │   │                                 #   warehouseId, items[], expected delivery.
│           │   │   │   ├── purchase-order-item.entity.ts # product/variant, quantity, cost, received qty.
│           │   │   │   ├── goods-receipt.entity.ts       # Against PO, full/partial.
│           │   │   │   │                                 #   Captures batch/lot, expiry, serials.
│           │   │   │   │                                 #   Creates cost layers (InventoryBatch).
│           │   │   │   └── goods-receipt-item.entity.ts  # Per-line receiving details.
│           │   │   ├── dto/
│           │   │   ├── purchase.service.ts
│           │   │   ├── receiving.service.ts
│           │   │   ├── purchase.controller.ts
│           │   │   └── purchase.module.ts
│           │   │
│           │   │  ── CRM APP (New, Phase 3) ───────────────────────────
│           │   │
│           │   ├── crm/                          # NEW: CRM (Vision §08)
│           │   │   ├── entities/
│           │   │   │   ├── lead.entity.ts                # contactId, source, status, qualification
│           │   │   │   ├── opportunity.entity.ts         # contactId, pipelineStageId, value, expected close
│           │   │   │   ├── pipeline-stage.entity.ts      # name, position, probability
│           │   │   │   ├── activity.entity.ts            # contactId, type (task/call/meeting/follow-up),
│           │   │   │   │                                 #   dueDate, assignedTo, status, notes
│           │   │   │   └── segment.entity.ts             # name, rules (JSONB), type
│           │   │   ├── dto/
│           │   │   ├── crm.service.ts
│           │   │   ├── crm.controller.ts
│           │   │   └── crm.module.ts
│           │   │
│           │   │  ── SUPPORTING MODULES ───────────────────────────────
│           │   │
│           │   ├── customer/                     # KEEP as compatibility layer. Gets contactId FK.
│           │   │                                 #   Existing 6 relations (orders, carts, reviews,
│           │   │                                 #   wishlists, addresses, billingInfos) stay.
│           │   │                                 #   New code uses Contact; existing code works
│           │   │                                 #   through Customer → Contact bridge.
│           │   ├── payment/                      # KEEP gateway integrations (eSewa, Khalti, etc.).
│           │   │                                 #   Finance module calls these for actual processing.
│           │   │                                 #   Existing Payment entity stays for historical orders.
│           │   ├── brand/                        # KEEP AS-IS
│           │   ├── category/                     # KEEP AS-IS
│           │   ├── media/                        # KEEP AS-IS
│           │   ├── reviews/                      # KEEP AS-IS
│           │   ├── wishlist/                     # KEEP AS-IS
│           │   ├── address/                      # KEEP AS-IS
│           │   ├── rbac/                         # EVOLVE: Add POS, purchase, warehouse, finance,
│           │   │                                 #   contact, shift, CRM permissions
│           │   ├── analytics/                    # EVOLVE: Add POS and Inventory analytics
│           │   ├── notification/                 # NEW: Notification infrastructure (Vision §06.5b, §13)
│           │   │   ├── entities/
│           │   │   │   ├── notification.entity.ts         # In-app: recipientId, type, title, body,
│           │   │   │   │                                  #   sourceDocument, readAt, channel (in_app/
│           │   │   │   │                                  #   email). Phase 2: sms/whatsapp.
│           │   │   │   └── alert-rule.entity.ts           # Configurable thresholds per org (Vision §06.5b):
│           │   │   │                                      #   type (shift_opened/shift_closed/
│           │   │   │                                      #   shift_open_too_long/mismatch_above_amount/
│           │   │   │                                      #   repeated_mismatches/large_cash_out/
│           │   │   │                                      #   excess_voids_refunds/low_stock/
│           │   │   │                                      #   expiring_batch/overdue_customer_due/
│           │   │   │                                      #   supplier_payable_due/pending_transfer/
│           │   │   │                                      #   failed_payment), threshold (number),
│           │   │   │                                      #   channels[] (in_app/email),
│           │   │   │                                      #   recipientRoles[], enabled.
│           │   │   ├── dto/
│           │   │   ├── notification.service.ts    # Create + deliver notifications
│           │   │   ├── alert-evaluator.service.ts # Listens to events, evaluates alert rules,
│           │   │   │                              #   triggers notifications. E.g. ShiftClosedEvent
│           │   │   │                              #   → check mismatch_above_amount rule → notify owner.
│           │   │   ├── shift-report.service.ts    # Auto-send end-of-shift report (Vision §06.5b):
│           │   │   │                              #   triggered by ShiftClosedEvent, compiles shift
│           │   │   │                              #   summary, sends to owner via in-app + email.
│           │   │   ├── report-export.service.ts   # PDF and Excel export for reports (Vision §06.5b).
│           │   │   │                              #   Shift summary, daily cash, discrepancy,
│           │   │   │                              #   staff accountability, IRD registers.
│           │   │   ├── notification.controller.ts
│           │   │   └── notification.module.ts
│           │   ├── socialchat/                   # KEEP AS-IS
│           │   ├── theme/                        # KEEP AS-IS
│           │   ├── seed/                         # KEEP AS-IS
│           │   │
│           │   │  ── PLATFORM ─────────────────────────────────────────
│           │   │
│           │   ├── tenant/                       # KEEP AS-IS
│           │   ├── subscription/                 # EVOLVE: Per-app subscriptions (Vision §12.1).
│           │   │                                 #   TenantSubscription changes from 1-per-tenant to
│           │   │                                 #   1-per-tenant-per-app. Each app (Commerce, POS,
│           │   │                                 #   Inventory, CRM) has own plans, billing, entitlements.
│           │   │                                 #   Feature toggle service: activation + permission +
│           │   │                                 #   toggle = three separate checks (§12.2).
│           │   │                                 #   Deactivation service (Vision §12.3): before
│           │   │                                 #   deactivating Inventory, require explicit warehouse
│           │   │                                 #   consolidation step — show which warehouses have
│           │   │                                 #   stock, let user pick target warehouse, merge
│           │   │                                 #   quantities, then deactivate. Never silently lose
│           │   │                                 #   multi-warehouse stock. Show which workflows
│           │   │                                 #   become unavailable and confirm records stay.
│           │   ├── platform-admin/               # KEEP AS-IS
│           │   └── api/                          # KEEP AS-IS
│           │
│           ├── middleware/                       # KEEP AS-IS
│           ├── test/                             # KEEP AS-IS
│           └── types/                            # KEEP AS-IS
│
└── packages/
    ├── common/                                  # KEEP AS-IS
    ├── events/                                  # EVOLVE: Add POS, purchase, finance,
    │                                            #   contact, warehouse, CRM event types
    └── tenant/                                  # KEEP AS-IS
```

### Key Design Decisions

#### Decision 1: Extend Order for POS, Don't Create a Parallel Sales Model

**Why:** Order already has `OrderChannel.POS`, item snapshots, payment support, and return flows.

**How:** Create a `POSSale` entity that wraps Order with POS-specific metadata (register, shift, receipt number, IRD bill number) rather than duplicating the transaction model.

```
POSSale (1:1) → Order (channel = 'pos')
                ├── OrderItem[]
                ├── PaymentTransaction[]  (via finance module)
                └── CreditNote[]  (via finance module, for returns)
```

**POS orchestrates finance module entities.** POS owns the user-facing workflows for sales returns (→ credit notes), purchase returns (→ debit notes), and simple purchase entry. The finance module owns the entities; POS owns the services that create and manage them in the POS context. This avoids duplicating financial entities while keeping POS self-contained from the user's perspective.

#### Decision 2: Evolve Inventory, Don't Replace It

**Why:** `InventoryTransaction` is already the append-only ledger we need (Vision §05.5). `InventoryBatch` already tracks FIFO with cost/selling prices (= cost layers, Vision §05.8).

**How:**
1. Add `warehouseId` to `Inventory`, `InventoryBatch`, and `InventoryTransaction`
2. Add `productVariantId` alongside `productId` (nullable for backward compat)
3. Add `expiryDate` to `InventoryBatch` for FEFO support
4. Create a default warehouse during migration for existing data
5. Change Inventory from 1:1-Product to unique(productId, productVariantId, warehouseId)

**What NOT to do:**
- Do NOT create a new `StockMovement` entity — `InventoryTransaction` IS the stock movement ledger
- Do NOT remove `quantityOnHand`/`quantityReserved` from Inventory — they're denormalized caches that make reads fast

#### Decision 3: Contact Wraps Customer, Not Replaces It

**Why:** Customer has 6 relations (orders, carts, reviews, wishlists, addresses, billingInfos). Changing FK targets on all of these is risky.

**How:**
1. Create `Contact` entity with identity fields and roles (customer/supplier/lead)
2. Create `CustomerProfile` with FK to Contact AND FK to existing Customer (bridge). Keeps storefront auth (password, login).
3. Create `SupplierProfile` with FK to Contact
4. Customer entity stays, gets a `contactId` FK
5. New code uses Contact; existing code continues to work through Customer
6. Duplicate detection: match by phone/email, offer merge (Vision §08.1)

#### Decision 4: Finance Module Generalizes Payment

**Why:** Current Payment is order-coupled (`orderId` required). POS needs payments against sales, purchases need payments against PO, store credit needs payments against nothing (Vision §10).

**How:**
1. Create `PaymentTransaction` in finance module — generic: `referenceType` + `referenceId` instead of `orderId`
2. Existing `Payment` entity stays for historical orders; new payments go through `PaymentTransaction`
3. All ledgers (store credit, loyalty, customer due, supplier payable) live in finance as append-only
4. Existing `payment` module keeps gateway integrations (eSewa, Khalti, etc.) — finance calls them
5. Credit notes and debit notes are first-class financial documents in finance module

#### Decision 5: POS Owns Its Workflows, Finance Owns the Entities

**Why:** Vision §02 says POS owns sales returns, purchase returns, credit/debit notes, simple purchases, and simple dues/payables. But credit notes, debit notes, and ledgers are shared financial infrastructure used by Commerce and Inventory too.

**How:** Finance module provides entities and low-level services (create credit note, record ledger entry). POS module provides the user-facing services that orchestrate them:
- `pos-return.service.ts` calls `credit-note.service.ts` + `ledger.service.ts` + `inventory.service.ts`
- `pos-purchase-return.service.ts` calls `debit-note.service.ts` + `ledger.service.ts` + `inventory.service.ts`
- `pos-purchase.service.ts` calls `ledger.service.ts` + `inventory.service.ts`

This matches Odoo's pattern: `account` module owns invoices/credit notes, `point_of_sale` module orchestrates them in the POS context.

#### Decision 6: Per-App Subscriptions Replace Single Tenant Subscription

**Why:** Vision §12.1 requires each app to have its own pricing, plans, and billing.

**How:**
1. Add `app` column to `TenantSubscription` (enum: commerce/pos/inventory/crm)
2. Change unique constraint from `(tenantId)` to `(tenantId, app)`
3. Each app has its own plans in `SubscriptionPlan` (add `app` column)
4. `PlanEntitlement` already supports flexible rules — reuse as-is
5. Add `FeatureToggle` entity or config for per-organization optional features (Vision §14)
6. Three-check enforcement everywhere: activation + permission + toggle (Vision §12.2)

#### Decision 7: Remove Exchange Type from OrderReturn

**Why:** Vision §06.4 explicitly states: "There is no combined 'return/exchange' flow: a replacement item is always a new, separate sale." The existing `exchange` OrderReturnType and replacement fields conflict.

**How:**
1. Remove `exchange` from `OrderReturnType` enum (keep `return_refund` only)
2. Remove `replacementProductId`, `replacementNameSnapshot`, `replacementUnitPrice` from `OrderReturnItem`
3. Remove `replacementValue`, `amountDue` from `OrderReturn`
4. All returns produce credit notes; a replacement is a separate new sale

---

## 4. Proposed Frontend Architecture

### Current State (Verified)

The frontend is a single Next.js 16 app with 5 route groups: `(auth)`, `(dashboard)`, `(storefront)`, `(editor)`, `(superadmin)`. 26 component directories, 24 API client directories. No POS, Inventory app, CRM, or Launcher route groups exist.

### Target Architecture

```
ecom-engine-fe/
└── src/
    ├── app/
    │   ├── (auth)/                               # KEEP AS-IS
    │   │
    │   ├── (launcher)/                           # NEW — App switcher + marketplace (Phase 1)
    │   │   ├── layout.tsx                        # Global shell: org switch, profile, notifications
    │   │   ├── page.tsx                          # Shows activated apps, switch between them
    │   │   └── marketplace/
    │   │       └── page.tsx                      # Browse, compare, activate, manage subscriptions
    │   │
    │   ├── (dashboard)/                          # EVOLVE → Commerce app workspace
    │   │   ├── layout.tsx                        # Commerce sidebar: Home · Orders · Products ·
    │   │   │                                     #   Customers · Storefront · Settings (Vision §03)
    │   │   ├── dashboard/                        # Commerce overview
    │   │   ├── products/                         # EVOLVE: variant management UI
    │   │   │   ├── page.tsx                      # Product list (shared catalogue)
    │   │   │   ├── create/page.tsx               # Product creation (Vision §04 7-step flow):
    │   │   │   │                                 #   1. Name → 2. Simple or variants →
    │   │   │   │                                 #   3. Price → 4. SKU/barcode → 5. Stock
    │   │   │   │                                 #   tracking → 6. Save → 7. Optional advanced.
    │   │   │   │                                 #   Form adapts to activated apps.
    │   │   │   └── [id]/
    │   │   │       └── page.tsx                  # Product edit + variant editor
    │   │   ├── orders/                           # EVOLVE: channel filter, separate payment/fulfilment status
    │   │   ├── returns/                          # EVOLVE: credit-note based returns
    │   │   ├── customers/                        # EVOLVE → contacts (shared directory view)
    │   │   ├── inventory/                        # KEEP: basic stock view in Commerce
    │   │   ├── payments/                         # KEEP AS-IS
    │   │   ├── brand/                            # KEEP
    │   │   ├── categories/                       # KEEP
    │   │   ├── discounts/                        # KEEP
    │   │   ├── delivery-rates/                   # KEEP
    │   │   ├── reviews/                          # KEEP
    │   │   ├── chat/                             # KEEP
    │   │   ├── media/                            # KEEP
    │   │   ├── integrations/                     # KEEP
    │   │   ├── themes/                           # KEEP
    │   │   ├── api-keys/                         # KEEP
    │   │   └── settings/                         # EVOLVE: add feature toggles
    │   │
    │   ├── (pos)/                                # NEW — POS app workspace (Phase 1)
    │   │   ├── layout.tsx                        # Minimal chrome, touch-optimized.
    │   │   │                                     # Sidebar (Vision §03): Register · Sales & Returns ·
    │   │   │                                     #   Purchases & Returns · Products · Contacts ·
    │   │   │                                     #   Reports · Settings
    │   │   ├── register/                         # Main checkout screen (Vision §06.1)
    │   │   │   └── page.tsx                      # Scan/search/grid, cart, payment, receipt.
    │   │   │                                     #   Touch grid, visual categories, favourites,
    │   │   │                                     #   variant picker, numpad, hold/recall,
    │   │   │                                     #   line/cart discounts, quick-cash buttons.
    │   │   ├── sales/                            # Sales history + returns (Vision §06.4, 06.5a)
    │   │   │   ├── page.tsx                      # Sales list: filter by date, cashier, customer,
    │   │   │   │                                 #   payment method, status. Receipt lookup by
    │   │   │   │                                 #   invoice number, barcode, customer, phone, date.
    │   │   │   ├── [id]/page.tsx                 # Sale detail: payment breakdown, return status,
    │   │   │   │                                 #   linked credit notes
    │   │   │   └── returns/
    │   │   │       └── page.tsx                  # Sales return: lookup bill → select items →
    │   │   │                                     #   reason → restock decision → credit note →
    │   │   │                                     #   settlement. Credit note list + search.
    │   │   ├── purchases/                        # Simple purchase + purchase returns (Vision §06.4)
    │   │   │   ├── page.tsx                      # Purchase list, simple purchase entry
    │   │   │   └── returns/
    │   │   │       └── page.tsx                  # Purchase return → debit note
    │   │   ├── products/                         # Shared product catalogue (use/basic edit)
    │   │   │   └── page.tsx
    │   │   ├── contacts/                         # Customer/supplier (use, quick-create) (Vision §06.3)
    │   │   │   └── page.tsx                      # Search, quick-create, due/credit/loyalty view,
    │   │   │                                     #   duplicate detection
    │   │   ├── shift/                            # Register sessions (Vision §06.5, 06.5b)
    │   │   │   ├── page.tsx                      # Open/close shift, cash-in/out/drop,
    │   │   │   │                                 #   denomination counting, blind closing
    │   │   │   │                                 #   (hides expected cash while counting),
    │   │   │   │                                 #   expected vs counted, discrepancy + reason
    │   │   │   ├── [id]/page.tsx                 # Shift detail + explain difference view:
    │   │   │   │                                 #   line-by-line expected cash breakdown,
    │   │   │   │                                 #   flagged likely causes (refunds, voids,
    │   │   │   │                                 #   cash-out, overrides, opening difference)
    │   │   │   └── [id]/review/page.tsx          # Owner review workflow (Vision §06.5b):
    │   │   │                                     #   accept, request explanation, record
    │   │   │                                     #   shortage, write off, or adjust. Each
    │   │   │                                     #   decision logged with who and when.
    │   │   ├── reports/                          # POS reports (Vision §06.5b, §13)
    │   │   │   └── page.tsx                      # Shift summary, daily cash, staff accountability,
    │   │   │                                     #   discrepancy, cash movement log, voids/refunds,
    │   │   │                                     #   payment method breakdown, IRD sync monitor
    │   │   └── settings/                         # POS config
    │   │       └── page.tsx                      # Register config, payment methods, receipt layout,
    │   │                                         #   return policy, shift settings (require shift,
    │   │                                         #   blind closing), IRD config (PAN, CBMS endpoints),
    │   │                                         #   loyalty rules, store credit toggle, credit sales,
    │   │                                         #   credit limit config (org default + per-customer,
    │   │                                         #   warn/block mode), alert thresholds (mismatch
    │   │                                         #   amount, open-shift timeout, repeated mismatches,
    │   │                                         #   large cash-out, excess voids/refunds)
    │   │
    │   ├── (inventory)/                          # NEW — Inventory app workspace (Phase 2)
    │   │   ├── layout.tsx                        # Sidebar (Vision §03): Overview · Products ·
    │   │   │                                     #   Stock · Purchases · Reports · Settings
    │   │   ├── overview/                         # Vision §05.14: actionable home with tiles
    │   │   │   └── page.tsx
    │   │   ├── products/                         # Shared catalogue with stock-related management
    │   │   │   ├── page.tsx
    │   │   │   └── [id]/page.tsx                 # Tabs: Overview, Stock, Movements, Batches/Serials
    │   │   ├── stock/                            # Vision §05.5–05.12: Stock sub-views
    │   │   │   ├── movements/page.tsx            # Movement ledger
    │   │   │   ├── transfers/page.tsx            # Transfer orders
    │   │   │   ├── counts/page.tsx               # Stock counts
    │   │   │   └── adjustments/page.tsx          # Stock adjustments
    │   │   ├── warehouses/                       # Warehouse management
    │   │   │   ├── page.tsx
    │   │   │   └── [id]/page.tsx
    │   │   ├── purchases/                        # Full purchase orders + receiving
    │   │   │   ├── page.tsx
    │   │   │   ├── [id]/page.tsx
    │   │   │   └── receive/[id]/page.tsx         # Goods receiving with batch/serial capture
    │   │   ├── reports/                          # Vision §05.15
    │   │   │   └── page.tsx                      # Valuation, stock by warehouse, low stock,
    │   │   │                                     #   expiry, movement history, traceability
    │   │   └── settings/
    │   │       └── page.tsx                      # Warehouses, tracking defaults, removal strategies,
    │   │                                         #   expiry alerts, transfer approvals, costing
    │   │
    │   ├── (crm)/                                # NEW — CRM app workspace (Phase 3)
    │   │   ├── layout.tsx                        # Sidebar: Home · Contacts · Pipeline ·
    │   │   │                                     #   Activities · Reports · Settings
    │   │   ├── home/page.tsx                     # Actionable: dues, follow-ups, pipeline summary
    │   │   ├── contacts/                         # Full contact directory
    │   │   │   ├── page.tsx                      # Search, filter, segment
    │   │   │   └── [id]/page.tsx                 # Customer 360 / Supplier view (Vision §08.2–08.3)
    │   │   ├── pipeline/page.tsx                 # Visual pipeline with stages
    │   │   ├── activities/page.tsx               # Tasks, calls, meetings, follow-ups
    │   │   ├── reports/page.tsx
    │   │   └── settings/page.tsx                 # Pipeline stages, loyalty programme, segments
    │   │
    │   ├── (storefront)/                         # KEEP AS-IS (add variant selectors, per-variant availability)
    │   ├── (editor)/                             # KEEP AS-IS
    │   ├── (superadmin)/                         # EVOLVE: per-app plan management
    │   └── api/                                  # KEEP AS-IS
    │
    ├── components/
    │   ├── ui/                                   # KEEP: 57 shadcn primitives
    │   ├── common/                               # KEEP
    │   ├── data-grid/                            # KEEP
    │   │
    │   │  ── Existing domain components (KEEP all 26) ──
    │   ├── product/                              # EVOLVE: variant editor, attribute picker,
    │   │                                         #   product creation flow (Vision §04)
    │   ├── order/                                # EVOLVE: channel badge, separate payment/fulfilment status
    │   ├── customer/                             # KEEP as compatibility; new contact components preferred
    │   ├── inventory/                            # EVOLVE: warehouse selector, batch table
    │   ├── returns/                              # EVOLVE: credit-note based returns
    │   │   ... (all other existing: KEEP AS-IS)
    │   │
    │   │  ── New domain components ──────────────
    │   ├── pos/                                  # NEW: POS checkout and operations
    │   │   ├── checkout/
    │   │   │   ├── product-search.tsx            # Barcode (camera/USB/BT) + text search + typeahead
    │   │   │   ├── touch-grid.tsx                # Visual category tiles with breadcrumbs
    │   │   │   ├── variant-picker.tsx            # One-tap variant selection
    │   │   │   ├── cart-panel.tsx                # Items, quantities, line/cart discounts, notes
    │   │   │   ├── payment-panel.tsx             # Split payment, cash/card/wallet/credit/loyalty,
    │   │   │   │                                 #   tendered/change, quick-cash buttons
    │   │   │   ├── customer-quick-create.tsx     # Phone + name, duplicate detection (Vision §06.3)
    │   │   │   ├── numpad.tsx                    # Touch-friendly number input
    │   │   │   └── receipt.tsx                   # Printable receipt with barcode, invoice number,
    │   │   │                                     #   configurable layout, reprint-as-copy
    │   │   ├── shift/
    │   │   │   ├── open-shift-dialog.tsx         # Opening float, denomination counting,
    │   │   │   │                                 #   carry-over from previous shift
    │   │   │   ├── close-shift-dialog.tsx        # Closing count (optionally by denomination),
    │   │   │   │                                 #   expected vs counted (hidden in blind mode),
    │   │   │   │                                 #   discrepancy + mandatory reason, staff confirm
    │   │   │   ├── cash-event-dialog.tsx         # Cash-in, cash-out, cash-drop with reason
    │   │   │   ├── explain-difference.tsx        # Vision §06.5b: line-by-line expected cash,
    │   │   │   │                                 #   flags likely causes (refunds, voids, cash-out,
    │   │   │   │                                 #   overrides, opening difference)
    │   │   │   └── shift-review-panel.tsx        # Owner review actions: accept, request
    │   │   │                                     #   explanation, record shortage, write off,
    │   │   │                                     #   adjust — with reason and confirmation
    │   │   ├── returns/
    │   │   │   ├── sales-return-flow.tsx         # Bill lookup → item selection → reason →
    │   │   │   │                                 #   restock decision → credit note → settlement
    │   │   │   ├── purchase-return-flow.tsx      # Supplier + purchase lookup → items → reason →
    │   │   │   │                                 #   debit note → settlement
    │   │   │   └── credit-note-list.tsx          # Search, reprint, manual credit note
    │   │   └── reports/
    │   │       ├── shift-summary.tsx             # Vision §06.5b: full shift report
    │   │       ├── daily-cash-report.tsx
    │   │       ├── staff-accountability.tsx      # Per-staff: shifts, mismatches, totals
    │   │       ├── discrepancy-report.tsx        # By date, register, staff, review status
    │   │       └── ird-sync-monitor.tsx          # Pending/failed/synced bills and credit notes
    │   │
    │   ├── contact/                              # NEW: unified contact management
    │   │   ├── contact-form.tsx                  # Full contact form (CRM)
    │   │   ├── contact-list.tsx                  # Searchable directory
    │   │   ├── contact-merge-dialog.tsx          # Duplicate detection + merge (Vision §08.1)
    │   │   └── supplier-profile-form.tsx
    │   │
    │   ├── purchase/                             # NEW: purchase components
    │   │   ├── simple-purchase-form.tsx          # POS simple purchase (Vision §09.1)
    │   │   ├── purchase-order-form.tsx           # Full PO (Inventory, Phase 2)
    │   │   ├── goods-receipt-form.tsx            # Receiving with batch/serial capture
    │   │   └── purchase-return-form.tsx
    │   │
    │   ├── warehouse/                            # NEW: warehouse components (Phase 2)
    │   │   ├── warehouse-form.tsx
    │   │   ├── warehouse-selector.tsx
    │   │   ├── transfer-order-form.tsx
    │   │   └── stock-count-form.tsx
    │   │
    │   ├── finance/                              # NEW: financial components
    │   │   ├── credit-note-form.tsx
    │   │   ├── debit-note-form.tsx
    │   │   ├── ledger-table.tsx                  # Reusable for all ledger types
    │   │   └── payment-allocation.tsx
    │   │
    │   ├── launcher/                             # NEW: app switcher + marketplace
    │   │   ├── app-card.tsx
    │   │   └── marketplace-card.tsx
    │   │
    │   ├── global/                               # NEW: Cross-app shared components
    │   │   ├── global-search.tsx                  # Vision §03: One search for products, contacts,
    │   │   │                                     #   documents; context-aware. "+ New" quick creation.
    │   │   │                                     #   Command palette style (Cmd+K). Results grouped
    │   │   │                                     #   by type, filtered by current app context.
    │   │   ├── notification-bell.tsx              # In-app notification list (Vision §13):
    │   │   │                                     #   unread count, grouped by app, mark read,
    │   │   │                                     #   click navigates to source document.
    │   │   └── guided-setup-wizard.tsx            # Vision §03: Short wizards for first-time setup.
    │   │                                         #   Reusable stepper component. Used for:
    │   │                                         #   - First POS setup (register, payment methods)
    │   │                                         #   - Activate Inventory (warehouse mapping, §05.3)
    │   │                                         #   - Enable tracking on existing stock (§14)
    │   │                                         #   - First CRM setup
    │   │                                         #   Optional steps can be skipped.
    │   │
    │   └── report/                               # NEW: Shared report components
    │       ├── report-export-button.tsx           # PDF and Excel export (Vision §06.5b)
    │       └── report-filter-bar.tsx              # Date, register, staff, status filters
    │
    ├── hooks/                                    # EVOLVE
    │   ├── use-mobile.ts                         # Existing
    │   ├── use-pos-checkout.ts                   # NEW: checkout state management
    │   ├── use-shift.ts                          # NEW: current shift context
    │   ├── use-barcode-scanner.ts                # NEW: camera/USB/BT barcode
    │   ├── use-contact.ts                        # NEW: contact search + quick-create
    │   ├── use-feature-toggle.ts                 # NEW: check activation + permission + toggle
    │   ├── use-global-search.ts                  # NEW: search across products, contacts, documents
    │   └── use-notifications.ts                  # NEW: notification polling/websocket + unread count
    │
    └── lib/
        ├── api/                                  # EVOLVE: add new API clients
        │   ├── shared/                           # KEEP
        │   │  ── Existing (KEEP all 24) ─────────
        │   ├── product/                          # EVOLVE: variant endpoints
        │   ├── order/                            # EVOLVE: channel filter, payment/fulfilment status
        │   ├── inventory/                        # EVOLVE: warehouse, batch/serial endpoints
        │   ├── customer/                         # KEEP (bridge to contact)
        │   ├── ... (all existing)
        │   │  ── New ────────────────────────────
        │   ├── contact/                          # NEW: unified contact CRUD
        │   ├── pos/                              # NEW: checkout, shift, register, sales, IRD
        │   ├── pos-purchase/                     # NEW: simple purchase entry
        │   ├── purchase/                         # NEW: full PO (Phase 2)
        │   ├── warehouse/                        # NEW: warehouse, transfer, count (Phase 2)
        │   ├── finance/                          # NEW: payments, ledgers, credit/debit notes
        │   ├── crm/                              # NEW: leads, pipeline, activities (Phase 3)
        │   ├── launcher/                         # NEW: app switching, marketplace
        │   └── notification/                     # NEW: notifications, alert config
        │
        ├── constants/                            # KEEP
        ├── data-grid/                            # KEEP
        ├── storefront/                           # KEEP
        └── theme-engine/                         # KEEP
```

### Frontend Design Decisions

#### Decision: Route Groups as App Boundaries (Vision §02)

Each Vision app maps to a Next.js route group with its own layout, navigation, and experience:

| Vision App | Route Group | Sidebar Items (Vision §03) |
|-----------|-------------|---------------------------|
| Commerce | `(dashboard)` | Home · Orders · Products · Customers · Storefront · Settings |
| POS | `(pos)` | Register · Sales & Returns · Purchases & Returns · Products · Contacts · Reports · Settings |
| Inventory | `(inventory)` | Overview · Products · Stock · Purchases · Reports · Settings |
| CRM | `(crm)` | Home · Contacts · Pipeline · Activities · Reports · Settings |
| Launcher | `(launcher)` | App cards + marketplace |

**Rules from Vision §03:**
- 5–7 sidebar items per app maximum
- Tabs and sub-views over new sidebar entries (e.g. Stock contains Movements, Counts, Transfers, Adjustments)
- Switched-off features do not appear (never greyed out)
- Max three clicks for frequent tasks
- Home screens show what needs attention, not a wall of charts

#### Decision: POS Layout is Touch-First

POS checkout (`/pos/register`) is a dedicated layout optimized for tablet, phone, and desktop touch. Large targets, minimal chrome, fast scan-add-pay-print flow. Build POS-specific primitives (numpad, barcode input, touch grid, quick-action buttons) in `components/pos/checkout/` using the same shadcn design tokens.

---

## 5. Database Evolution Strategy

### Migration Approach: Additive, Never Destructive

```
Phase 1 migrations (run in order):

  -- 1. CONTACTS --
  CREATE TABLE contacts (...)                          -- Unified contact
  CREATE TABLE customer_profiles (...)                 -- FK to contacts + FK to customers (bridge)
  CREATE TABLE supplier_profiles (...)                 -- FK to contacts
  ALTER TABLE customers ADD COLUMN contact_id UUID     -- Bridge, nullable
  -- Data migration: create contacts from existing customers, link back
  INSERT INTO contacts (...) SELECT ... FROM customers
  UPDATE customers SET contact_id = ...

  -- 2. VARIANTS --
  CREATE TABLE product_attributes (...)                -- Attribute definitions
  CREATE TABLE product_attribute_values (...)          -- Attribute values
  CREATE TABLE product_variants (...)                  -- FK to products. SKU (unique), barcode (unique),
                                                       --   sellingPrice, costPrice, weight, dimensions,
                                                       --   image, status, reorderThreshold.
  ALTER TABLE products ADD COLUMN type VARCHAR          -- 'simple' | 'variable' | 'service'
  ALTER TABLE products ADD COLUMN pos_available BOOLEAN DEFAULT true
  ALTER TABLE products ADD COLUMN pos_favourite BOOLEAN DEFAULT false
  ALTER TABLE products ADD COLUMN tracking_mode VARCHAR DEFAULT 'none'
  ALTER TABLE products ADD COLUMN unit_of_measure VARCHAR DEFAULT 'piece'

  -- 3. INVENTORY EVOLUTION --
  ALTER TABLE inventories ADD COLUMN warehouse_id UUID     -- Nullable Phase 1 (default warehouse)
  ALTER TABLE inventories ADD COLUMN product_variant_id UUID
  ALTER TABLE inventories DROP CONSTRAINT inventories_product_id_unique  -- Was 1:1
  ALTER TABLE inventories ADD CONSTRAINT inventories_unique
    UNIQUE (product_id, product_variant_id, warehouse_id)
  ALTER TABLE inventory_batches ADD COLUMN warehouse_id UUID
  ALTER TABLE inventory_batches ADD COLUMN product_variant_id UUID
  ALTER TABLE inventory_batches ADD COLUMN expiry_date TIMESTAMPTZ
  ALTER TABLE inventory_batches ADD COLUMN supplier_id UUID   -- FK to contacts
  ALTER TABLE inventory_batches ADD COLUMN manufacturing_date TIMESTAMPTZ
  ALTER TABLE inventory_transactions ADD COLUMN warehouse_id UUID
  ALTER TABLE inventory_transactions ADD COLUMN product_variant_id UUID
  ALTER TABLE inventory_transactions ADD COLUMN batch_number VARCHAR
  ALTER TABLE inventory_transactions ADD COLUMN serial_number VARCHAR
  -- Add new transaction types
  ALTER TYPE inventory_transaction_type ADD VALUE 'transfer_out'
  ALTER TYPE inventory_transaction_type ADD VALUE 'transfer_in'
  ALTER TYPE inventory_transaction_type ADD VALUE 'opening_stock'
  ALTER TYPE inventory_transaction_type ADD VALUE 'expired'
  ALTER TYPE inventory_transaction_type ADD VALUE 'scrap'

  -- 4. FINANCE --
  CREATE TABLE document_sequences (...)                -- type, fiscalYear, currentNumber, prefix
  CREATE TABLE payment_transactions (...)              -- Generalized: referenceType + referenceId
  CREATE TABLE payment_allocations (...)
  CREATE TABLE tax_snapshots (...)
  CREATE TABLE credit_notes (...)                      -- Sequential number, original sale ref,
                                                       --   reason, tax split, settlement, irdSyncStatus
  CREATE TABLE credit_note_items (...)                 -- Per-line with restock decision
  CREATE TABLE debit_notes (...)                       -- Sequential number, original purchase ref,
                                                       --   supplier, settlement
  CREATE TABLE debit_note_items (...)
  CREATE TABLE store_credit_ledger (...)               -- Append-only
  CREATE TABLE loyalty_ledger (...)                    -- Append-only
  CREATE TABLE customer_due_ledger (...)               -- Append-only
  CREATE TABLE supplier_payable_ledger (...)           -- Append-only

  -- 5. POS --
  CREATE TABLE registers (...)
  CREATE TABLE shifts (...)                            -- Full Vision §06.5b fields
  CREATE TABLE shift_cash_events (...)                 -- cash_in/out/drop/refund/float
  CREATE TABLE pos_sales (...)                         -- Wraps order, IRD fields
  CREATE TABLE pos_purchases (...)                     -- Simple purchase entry
  CREATE TABLE pos_purchase_items (...)
  CREATE TABLE held_carts (...)                        -- Hold/recall
  CREATE TABLE return_policies (...)                   -- Configurable per org

  -- 6. SUBSCRIPTION EVOLUTION --
  ALTER TABLE subscription_plans ADD COLUMN app VARCHAR  -- commerce/pos/inventory/crm
  ALTER TABLE tenant_subscriptions ADD COLUMN app VARCHAR
  ALTER TABLE tenant_subscriptions DROP CONSTRAINT tenant_subscriptions_tenant_id_unique
  ALTER TABLE tenant_subscriptions ADD CONSTRAINT tenant_subscriptions_unique
    UNIQUE (tenant_id, app)

  -- 7. ORDER EVOLUTION --
  ALTER TABLE order_items ADD COLUMN product_variant_id UUID
  ALTER TABLE order_items ADD COLUMN variant_name_snapshot VARCHAR
  -- Make shipping fields nullable (POS doesn't use them)
  ALTER TABLE orders ALTER COLUMN shipping_address_snapshot DROP NOT NULL
  -- Remove exchange type (do after data migration if any exchanges exist)
  -- ALTER TYPE order_return_type ... (handle carefully)
  ALTER TABLE order_returns ADD COLUMN credit_note_id UUID  -- Link to credit note

  -- 8. DEFAULT WAREHOUSE --
  CREATE TABLE warehouses (...)
  INSERT INTO warehouses (name, is_default) VALUES ('Main Warehouse', true)
  UPDATE inventories SET warehouse_id = (SELECT id FROM warehouses WHERE is_default = true)
  UPDATE inventory_batches SET warehouse_id = (SELECT id FROM warehouses WHERE is_default = true)
  UPDATE inventory_transactions SET warehouse_id = (SELECT id FROM warehouses WHERE is_default = true)

  -- 9. FEATURE TOGGLES --
  CREATE TABLE feature_toggles (...)                   -- Per-org: feature key, enabled, level
                                                       --   (organization/category/product)

  -- 10. NOTIFICATIONS AND ALERTS --
  CREATE TABLE notifications (...)                     -- recipientId, type, title, body,
                                                       --   sourceDocumentType, sourceDocumentId,
                                                       --   channel (in_app/email), readAt, createdAt
  CREATE TABLE alert_rules (...)                       -- Per-org: type (enum of alert types),
                                                       --   threshold (number), channels[] (in_app/email),
                                                       --   recipientRoles[], enabled

  -- 11. CREDIT LIMITS --
  ALTER TABLE contacts ADD COLUMN credit_limit DECIMAL  -- Per-customer override, nullable
  -- Org-level default credit limit stored in feature_toggles
  -- or a dedicated org_settings table

  -- 12. WEIGHED ITEMS --
  ALTER TABLE products ADD COLUMN is_weighed BOOLEAN DEFAULT false
  ALTER TABLE products ADD COLUMN price_per_unit DECIMAL  -- nullable
  ALTER TABLE products ADD COLUMN weight_unit VARCHAR     -- kg/g/lb, nullable
```

### Critical Migration Rules

1. **Every migration is reversible** — write `down()` methods
2. **New columns are nullable or have defaults** — existing rows must not break
3. **Data migration happens in the same transaction** as schema changes
4. **Test against a copy of production data** before deploying
5. **Never DROP columns in Phase 1** — deprecate, then drop in Phase 3+
6. **Existing order-coupled `Payment` entity stays** — historical data untouched

---

## 6. RBAC Evolution

### Current Permissions (Verified)

```typescript
// 16 existing modules:
products, categories, brands, inventory, orders, payments, customers,
reviews, discounts, delivery, media, chat, themes, settings, api_keys, staff
```

### New Permission Modules (Aligned with Vision §12.5)

```typescript
export const MODULES = {
  // ... existing 16 modules ...

  // POS (Vision §12.5)
  pos:          ['view', 'sell', 'discount', 'override_price', 'void',
                 'hold_recall', 'manage_register'],
  shifts:       ['view', 'open', 'close', 'cash_in_out', 'cash_drop',
                 'view_all_shifts', 'approve_discrepancy'],
  pos_returns:  ['view', 'sales_return', 'purchase_return', 'refund_to_cash',
                 'refund_to_store_credit', 'return_without_receipt',
                 'approve_above_limit'],
  pos_purchases:['view', 'create', 'record_payment'],

  // Finance
  finance:      ['view', 'credit_notes', 'debit_notes', 'ledgers', 'reports',
                 'adjust_store_credit', 'adjust_loyalty', 'credit_sales',
                 'receive_due_payment', 'supplier_payment'],

  // Contacts
  contacts:     ['view', 'create', 'update', 'delete', 'merge',
                 'view_sensitive', 'view_cost'],

  // Warehouse / Inventory app (Phase 2)
  warehouses:   ['view', 'manage', 'transfer', 'approve_transfer',
                 'count', 'adjust', 'view_valuation'],
  purchases:    ['view', 'create', 'receive', 'return', 'approve'],
  tracking:     ['assign_batch', 'assign_serial', 'sell_expired',
                 'change_tracking_mode'],

  // CRM (Phase 3)
  crm:          ['view', 'manage_leads', 'manage_pipeline', 'manage_activities',
                 'manage_segments', 'manage_loyalty_programme'],

  // IRD
  ird:          ['view_sync', 'retry_sync', 'configure'],
} as const;
```

### New Preset Roles

```typescript
// POS Cashier (Vision §06)
{
  key: 'pos_cashier',
  name: 'POS Cashier',
  description: 'Operates the register. Can sell, process returns, manage their shift.',
  permissions: [
    'pos:view', 'pos:sell', 'pos:hold_recall',
    'shifts:view', 'shifts:open', 'shifts:close', 'shifts:cash_in_out', 'shifts:cash_drop',
    'pos_returns:view', 'pos_returns:sales_return', 'pos_returns:refund_to_store_credit',
    'products:view', 'inventory:view', 'contacts:view', 'contacts:create',
    'finance:view', 'pos_purchases:view',
  ],
},
// POS Manager
{
  key: 'pos_manager',
  name: 'POS Manager',
  description: 'Full POS access including discounts, voids, register and shift management.',
  permissions: [
    'pos:*', 'shifts:*', 'pos_returns:*', 'pos_purchases:*',
    'contacts:*', 'products:view', 'inventory:*',
    'finance:*', 'warehouses:view', 'ird:view_sync', 'ird:retry_sync',
  ],
},
// Warehouse Manager (Phase 2)
{
  key: 'warehouse_manager',
  name: 'Warehouse Manager',
  description: 'Manages warehouses, transfers, stock counts, adjustments.',
  permissions: [
    'warehouses:*', 'inventory:*', 'purchases:*', 'tracking:*',
    'products:view', 'contacts:view',
  ],
},
```

---

## 7. Event System Evolution

### Current: @nestjs/event-emitter (In-Process)

This is fine for now. Each domain emits events, others listen.

### New Events to Add

```typescript
// packages/events/src/types/

// contact.ts
export interface ContactCreatedEvent { contactId: string; roles: string[]; source: string; }
export interface ContactMergedEvent { survivorId: string; mergedIds: string[]; }

// pos.ts
export interface ShiftOpenedEvent { shiftId: string; registerId: string; staffId: string; }
export interface ShiftClosedEvent { shiftId: string; discrepancy: number; status: string; }
export interface POSSaleCompletedEvent { saleId: string; orderId: string; shiftId: string; }
export interface POSSaleReturnedEvent { creditNoteId: string; originalSaleId: string; }

// purchase.ts
export interface PurchaseCreatedEvent { purchaseId: string; supplierId: string; }
export interface PurchaseReceivedEvent { receiptId: string; purchaseId: string;
  items: { productVariantId: string; quantity: number; batchId?: string; }[]; }
export interface PurchaseReturnedEvent { debitNoteId: string; purchaseId: string; }

// finance.ts
export interface CreditNoteIssuedEvent { creditNoteId: string; contactId: string; amount: number; }
export interface DebitNoteIssuedEvent { debitNoteId: string; contactId: string; amount: number; }
export interface PaymentReceivedEvent { paymentId: string; referenceType: string; referenceId: string; }
export interface LedgerEntryCreatedEvent { ledgerType: string; contactId: string; amount: number;
  sourceDocument: string; }

// warehouse.ts (Phase 2)
export interface TransferDispatchedEvent { transferId: string; sourceWarehouseId: string; }
export interface TransferReceivedEvent { transferId: string; destinationWarehouseId: string; }
export interface StockCountCompletedEvent { countId: string; warehouseId: string; adjustments: number; }

// inventory.ts
export interface LowStockEvent { productId: string; productVariantId?: string;
  warehouseId: string; available: number; reorderLevel: number; }
export interface StockReservedEvent { orderId: string; items: { productVariantId: string;
  quantity: number; }[]; }
export interface StockReservationReleasedEvent { orderId: string; reason: string; }
export interface BatchExpiringEvent { batchId: string; productId: string;
  expiryDate: string; daysRemaining: number; warehouseId: string; }

// notification.ts (consumed by notification module's alert-evaluator)
// No new event types — the alert-evaluator listens to existing events
// (ShiftClosedEvent, LowStockEvent, BatchExpiringEvent, etc.) and
// evaluates them against configured AlertRule thresholds to trigger
// notifications. This keeps event producers unaware of alerting.
```

### Future: Message Queue

Introduce **BullMQ + Redis** when needed for:
- Guaranteed delivery for critical events (IRD CBMS sync retry, payment webhooks)
- Background job processing (report generation, bulk operations)
- Cross-service communication (if extracting microservices)

Not now — in-process events are sufficient for the modular monolith.

---

## 8. Phased Delivery (Aligned with Vision §17)

### Phase 1 — MVP

**Backend:** contact module (with duplicate detection and merge service), product variants (with weighed item fields), finance module (payment transactions, credit/debit notes, all ledgers, document sequences, credit limit enforcement), POS module (register, shift with full §06.5b accountability including owner review workflow and explain-difference computation, checkout, sales return → credit note, purchase return → debit note, simple purchase entry, supplier payment recording, held carts, IRD/CBMS billing), inventory evolution (variant-aware, warehouse-ready, stock reservation service, tracking-setup service for enabling tracking on existing stock), notification module (in-app + email notifications, configurable alert rules, auto-send shift reports, PDF/Excel report export), subscription evolution (per-app, with deactivation consolidation flow for Inventory), feature toggles, RBAC additions, order evolution (remove exchange, add variant, nullable shipping).

**Frontend:** `(launcher)` with marketplace, `(pos)` with all Phase 1 pages (register/checkout, sales & returns, purchases & returns, products, contacts, shift with blind closing and owner review, reports, settings with credit limits and alert thresholds), `(dashboard)` evolved (variant editor with 7-step creation flow, contact view, feature toggles), `(storefront)` evolved (variant selectors), global components (global search/Cmd+K, notification bell, guided setup wizards for first-time setup and app activation).

### Phase 2 — Advanced Retail and Inventory

**Backend:** warehouse module (warehouses, transfers, counts, adjustments), purchase module (full POs, goods receipts, receiving with batch/serial), serial number entity, removal strategy service (FIFO/LIFO/FEFO), batch/serial/expiry tracking toggles, warehouse-aware purchase returns.

**Frontend:** `(inventory)` app with all pages, enhanced `(pos)` (batch/serial at sale, expiry warnings, weight-scale), multiple registers, PIN switching.

### Phase 3 — Advanced CRM

**Backend:** CRM module (leads, pipeline, activities, segmentation), loyalty tiers/campaigns/expiry, Customer 360 service.

**Frontend:** `(crm)` app with all pages, enhanced contact views.

---

## 9. Scalability Path

### Phase 1-2: Single-Process Modular Monolith

```
[Load Balancer] → [NestJS Process] → [PostgreSQL (schema-per-tenant)]
                        ↓
                   [S3 for media]
```

### Phase 3+: Add Caching + Background Jobs

```
[Load Balancer] → [NestJS Process(es)] → [PostgreSQL]
                        ↓                      ↑
                   [Redis Cache]          [Redis + BullMQ]
                        ↓                 (IRD retry, reports,
                   [S3 for media]          bulk operations)
```

### Future: Extract Hot Paths (only when proven necessary)

```
[API Gateway / Load Balancer]
    ├── [Commerce Service]  ──┐
    ├── [POS Service]         ├── [PostgreSQL]
    ├── [Inventory Service]  ──┘
    └── [Notification Service] → [Redis Pub/Sub]
```

---

## 10. Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Breaking existing Commerce during Phase 1 | Medium | Critical | Additive-only migrations, feature flags, full test suite |
| POS performance under load | Low | High | Dedicated POS sale service, Redis cache for product lookup |
| Data migration corrupts existing records | Low | Critical | Run migration on staging copy of prod first, dry-run mode |
| Scope creep in Phase 1 | High | Medium | Vision §17 defines exact Phase 1 scope; human reviews |
| IRD/CBMS requirements change before launch | Medium | High | Confirm current requirements with IRD before building; design for config |
| OrderReturn exchange→removal breaks existing data | Low | Medium | Data migration: convert existing exchanges to return + separate sale |
| Per-app subscription migration breaks billing | Medium | High | Migrate existing subscriptions to commerce app; grandfather existing plans |

---

## 11. For the AI Agent: How to Use This Document

1. **Read `BusinessEngine — Product Vision.md` first** — it is the authority. This document implements the Vision's technical requirements.
2. **Phase 1 scope is defined by Vision §17 MVP.** Do not add Phase 2/3 features to Phase 1.
3. **Answer the Vision's ten design questions (§20.11) before building any feature.**
4. **POS owns the user-facing workflows** for sales returns, purchase returns, credit/debit notes, and simple purchases. Finance module owns the entities. POS services orchestrate finance services.
5. **When creating new entities:** Follow the patterns in `base.entity.ts` (UUID PK, timestamps). Use TypeORM decorators matching existing style.
6. **When creating new modules:** Follow the NestJS module pattern in existing modules (module, service, controller, DTOs, entities).
7. **When evolving existing entities:** Add columns as nullable with defaults. Never remove columns in the same migration that adds them elsewhere.
8. **When adding RBAC permissions:** Add to `permissions.ts` MODULES object. Create preset roles. Add permission checks in controllers using existing guard patterns.
9. **When creating frontend pages:** Use the route group pattern. 5–7 sidebar items max. Use existing components from `components/ui/`. Use TanStack Query for data fetching. Use react-hook-form + zod for forms.
10. **Three-check enforcement everywhere:** activation (subscription) + permission (RBAC) + toggle (feature config). All must pass.
11. **Never show disabled/greyed-out advanced features.** When a toggle is off, the feature is hidden.
12. **Test everything against existing data.** If you're unsure whether a migration is safe, ask.
13. **Every balance is derived from append-only ledger entries.** Never allow direct balance edits. Corrections are new entries with reasons.
14. **Notifications:** Use the notification module for alerts and auto-sent reports. Alert rules are configurable per org. The alert-evaluator listens to domain events and triggers notifications — event producers stay unaware of alerting.
15. **Credit limits:** Enforced by `credit-limit.service.ts` in the finance module. Configurable at org and per-customer level. Warn or block per config. Override requires permission and is logged.
16. **Stock reservations:** Commerce orders use `reservation.service.ts` in inventory. Reserve on placement, release on cancel/expiry, convert to deduction on fulfilment. Idempotent by orderId+itemId.
17. **Shift owner review:** Mismatched shifts require owner/manager review via `shift-review.service.ts`. Decisions (accept, shortage, write-off, adjust) are logged immutably. The explain-difference view is computed by `explain-difference.service.ts`.
18. **Global search:** Use `components/global/global-search.tsx` (Cmd+K). Results grouped by type (products, contacts, documents), filtered by current app context.
19. **Guided setup:** Use `components/global/guided-setup-wizard.tsx` for first-time setup, app activation, and enabling tracking on existing stock. Steps are skippable.
20. **Deactivation consolidation:** Before deactivating Inventory, the subscription module requires explicit warehouse consolidation — user picks target warehouse, quantities merge, then deactivation proceeds. Never silently lose multi-warehouse stock.
21. **Report export:** All reports support PDF and Excel export via `report-export.service.ts` in the notification module. Shift summaries, daily cash, discrepancy, staff accountability, IRD registers.

---

*Last updated: 2026-12-14*
*Aligned with: BusinessEngine — Product Vision.md (same date)*
