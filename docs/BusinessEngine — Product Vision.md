# EcomEngine — Product Vision & Application Ecosystem

**Merged authoritative specification** · Commerce, POS, Inventory, CRM · Status: working product direction

This merges the two earlier documents (the detailed AI-oriented spec and the expanded-vision spec). Contradictions are resolved, duplicates removed, and every requirement is written so an AI coding agent can act on it.

---

## 00. AI quick-start (read this first)

**What EcomEngine is:** four focused business apps — **Commerce, POS, Inventory, CRM** — that share one set of business records (products, contacts, stock, transactions). Each app is separately activated and **separately priced and subscribed**.

**Goal in one sentence:** *Keep the capability of Odoo and Zoho, remove the complexity.* Use them as **capability references, not UI references**.

**Core architectural principle:** simple for the user does not mean simplistic internally. The data model, transaction handling, stock ledger and business rules must be robust enough for advanced operations even when the user sees a simple interface.

### The four apps

| App | Purpose | Owns | Does NOT own |
| --- | --- | --- | --- |
| **Commerce** | Run an online store | Storefront, themes, online orders, online checkout, online returns intake | Warehouses, transfers, batch/serial control |
| **POS** | Fast in-person selling | Checkout, payments, sales returns, purchase returns, credit/debit notes, register sessions, simple purchase entry, simple customer dues and supplier payables, IRD (Nepal) billing compliance | Full CRM, full accounting, warehouse operations |
| **Inventory** | Advanced stock control | Warehouses, transfers, batch/serial/expiry, removal strategies, FIFO cost layers, purchasing and receiving, counts, valuation | Selling, storefront, relationship management |
| **CRM** | Customer and supplier relationships | Contact directory, Customer 360, leads, pipeline, activities, segmentation, loyalty programme management | Billing, stock |

### Ten golden rules

1. **One product record** per organization, reused by every app. Variants live inside that product.
2. **One contact record** per person/company, reused by every app (customer, supplier, lead, or several roles).
3. **Basic by default, advanced on demand.** Basic stock works inside POS and Commerce; advanced stock needs Inventory.
4. **Every advanced feature is optional and switchable.** When off, it is hidden (never greyed out).
5. **Minimal navigation.** 7-10 sidebar items per app; depth through tabs, filters, quick actions, search.
6. **Every number is traceable.** Stock, dues, store credit, loyalty points, payables, and cash-drawer totals are derived from recorded transactions, never typed in as raw balances.
7. **No silent duplication** of products, contacts, stock, or balances.
8. **Activation, upgrade, downgrade never require migration** or lose data.
9. **Permissions, entitlements and activation are three separate checks**, enforced everywhere.
10. **Preserve and extend** what already exists. Do not rebuild working functionality.

### Conflict-resolution (precedence) rules

If two parts of this document disagree, use this order:

1. Section 00 golden rules and the "AI must never" list.
2. Sections 04–11 (domain specifications) and Section 15 (data integrity).
3. Sections 12–14 (activation, reporting, configuration).
4. Sections 17–18 (roadmap, scenarios) — illustrative, never override rules.

If still ambiguous: choose the simpler option, state the assumption, and ask the product owner before building anything that conflicts with Sections 01, 02, 04 or the never-list.

### AI must never

- Create duplicate products, variants, contacts, stock records or balances (including per-app copies).
- Create a separate customer or supplier database in any app.
- Silently change stock quantities, or edit balances, costs or cost layers as raw numbers.
- Overwrite or delete transaction history (a return never rewrites the original sale; closed sessions are immutable).
- Introduce a sidebar item, advanced field or workflow without checking Sections 03 and 14.
- Show disabled/greyed-out advanced features when a toggle is off.
- Force batch, serial, expiry, variants, loyalty or credit features on businesses that did not enable them.
- Block everyday selling or ordering to push an upsell.
- Implement a partial feature and call it complete, or expose unfinished capabilities as ready.
- Introduce new modules, abstractions, or technology choices unless requested.

### Document map

| Section | Content |
| --- | --- |
| 00 | AI quick-start |
| 01 | Vision and philosophy |
| 02 | Architecture of the four apps |
| 03 | UX principles and design standards |
| 04 | Shared catalogue and variants |
| 05 | Inventory and traceability |
| 06 | POS and retail operations |
| 07 | Commerce and online selling |
| 08 | CRM and relationships |
| 09 | Purchasing and suppliers |
| 10 | Financial transactions and balances |
| 11 | Cross-application workflows |
| 12 | Activation, pricing, subscriptions, permissions |
| 13 | Reporting, analytics, notifications |
| 14 | Feature configuration |
| 15 | Data integrity and audit |
| 16 | Technical boundaries |
| 17 | MVP and roadmap |
| 18 | Business scenarios |
| 19 | Acceptance criteria |
| 20 | AI coding-agent instructions and testing |
| 21 | Glossary |

---

## 01. Product vision and philosophy

EcomEngine is a connected ecosystem of independent business applications. Each solves a clear problem and has its own focused workspace, navigation, dashboard, activation, and subscription. They must feel independent, not like tabs in one large ERP, yet work together through shared data and connected workflows.

**One business. Separate applications. Shared data. Connected workflows.**

A business starts with the app it needs today and adds others as it grows without re-entering products, customers, suppliers, or other records.

### Principles

1. **Independent applications** with distinct purpose and experience.
2. **Shared business records:** create once, available to every activated app the user may access.
3. **Progressive capability:** a basic version lives in an app; advanced workflows belong to the dedicated app.
4. **No forced duplication.**
5. **Upgrade without migration.**
6. **Simple by default:** do not expose ERP controls to a shop that needs simple billing or a simple store.
7. **Consistent ecosystem, distinct apps:** shared account controls, organization context, design language; purpose-built workspaces.
8. **Simplicity over feature count:** match Odoo/Zoho capability with fewer menus, screens, decisions. If a feature needs a manual, redesign it.
9. **Optional everything advanced.**
10. **Traceable by design:** every stock movement, payment, balance and loyalty point traces to a recorded document.
11. **Speed at the counter:** scan, add, pay, print are fast and touch-friendly and never blocked by setup screens.
12. **Do not trade correctness for simplicity, or simplicity for feature count.**

### Odoo / Zoho as capability references

- **Odoo:** functional breadth and connected workflows.
- **Zoho:** focused apps and integrated records.
- **EcomEngine:** the same ambition with simpler navigation, guided workflows, smart defaults, optional advanced features.

| Area | Odoo/Zoho-style capability | EcomEngine approach |
| --- | --- | --- |
| Variants | Attributes, generated combinations, per-variant SKU/price | One product form with an "Add options" step; optional |
| Batch/serial | Per-product tracking, lot/serial at receipt and delivery | One tracking dropdown (None/Batch/Serial) with org defaults |
| Expiry/removal | FEFO/FIFO/LIFO, alerts | Same strategies, safe defaults, "Expires soon" list |
| Costing | FIFO, average, valuation | FIFO cost layers first; more methods later |
| Warehouses | Locations, routes, transfers | Warehouses and transfers without exposing "routes"; one default warehouse |
| Purchasing | RFQ → PO → receipt → bill | Simple PO and receiving; bills shared with supplier payable |
| POS | Sessions, split pay, returns, loyalty, scanning, scales | Same, with one fast Register screen |
| Returns | Return orders, credit notes | One Return/Exchange flow from receipt lookup |
| CRM | Contacts, leads, pipeline | Shared directory first; pipeline progressive |
| Navigation | Many modules and menus | Four apps, 7-10 items each |

---

## 02. Architecture of the four applications

### Commerce

For businesses that operate an online store. Storefront and themes, product publishing, online orders, customer-facing shopping, online payments and cash on delivery (where configured), basic stock visibility and out-of-stock prevention, basic order overview. Usable **without** Inventory. Not the place for warehouse operations, transfers, receiving, or complex adjustments.

### POS

For businesses that sell in person. Fast checkout, search/barcode, sales history, returns and refunds, register sessions, simple customer selection/creation, simple supplier selection/creation, basic customer due and supplier payable, simple purchase entry, basic stock visibility and deduction. A cashier must never need CRM or Inventory for everyday billing. Customer/supplier management in POS is an operational convenience over the **shared** contact records, not a second database.

### Inventory

For businesses needing dedicated stock control. Stock on hand/reserved/available/incoming, movement ledger, purchase orders and receiving, multiple warehouses and locations, transfers, counts and reconciliation, replenishment, valuation, reports, detailed stock permissions. Unlocks advanced management for the **same** products POS and Commerce already use.

### CRM

For businesses needing a complete view of relationships. Shared customer/supplier directory, Customer 360, supplier relationship view, notes/tasks/follow-ups, leads, opportunities, pipeline, segmentation, loyalty programme management. POS and Commerce provide lightweight selection and quick-create over the same contact records.

### Ownership matrix

| Capability | Commerce | POS | Inventory | CRM |
| --- | --- | --- | --- | --- |
| Shared product catalogue | Use / basic edit | Use / basic edit | Full stock-related management | — |
| Variants (create/manage) | Use / basic edit | Use / basic edit | Full incl. per-variant stock | — |
| Online storefront | Own | — | — | — |
| Checkout, in-person billing | — | Own | — | — |
| Basic stock visibility | Yes | Yes | Yes | — |
| Basic stock deduction | Online order flow | POS sale flow | Receives shared movement | — |
| Multi-warehouse, transfers, counts | Fulfilment warehouse choice | Register warehouse choice | Own | — |
| Batch/serial/expiry | Transparent allocation | Select/scan at sale | Own | — |
| Removal strategies, expiry alerts | Transparent | Counter warnings | Own | — |
| FIFO cost layers, valuation | — | — | Own | — |
| Purchase orders, goods receiving | — | Simple purchase entry only | Own | — |
| Supplier selection/creation | — | Yes (purchasing) | Yes | Full directory |
| Customer selection/quick-create | Checkout account | Own | As needed | Full directory |
| Split payments | Online gateways | Own | — | — |
| Returns, credit notes, refunds | Online returns | In-store | Stock effect only | View history |
| Purchase returns, debit notes | — | Own | Stock effect only | View history |
| Store credit | Spend/view | Issue/spend/view | — | View/manage |
| Loyalty points | Earn/redeem | Earn/redeem | — | Manage programme and tiers |
| Register sessions, petty cash | — | Own | — | — |
| Customer due / supplier payable | — | Simple | Supplier payable | View |
| Leads, pipeline, segmentation | — | — | — | Own |
| Barcode scanning | Admin tools | Checkout | Receiving, counting, transfers | — |

This table defines intended ownership, not first-release scope (see Section 17).

### Non-goals

- One giant dashboard or one sidebar for every module.
- Making POS users open CRM to add a walk-in customer.
- Making Commerce users buy Inventory for a simple stock quantity.
- Per-app product, variant, or contact databases.
- Exposing multi-warehouse, transfer, count or advanced purchasing complexity to basic-stock users.
- Activation requiring migration or re-entry.
- A cluttered analytics launcher.
- Building more applications before the current four are validated.
- Copying Odoo/Zoho interfaces or menu structures.
- A full accounting ledger inside POS (future Books/Finance app).

---

## 03. UX principles and design standards

### Navigation rules

1. **7-10 sidebar items per app maximum.** Not one item per feature. Exact count is refined by usability testing.
2. **Tabs and sub-views over new sidebar entries** (e.g. *Stock* contains Movements, Counts, Transfers, Adjustments).
3. **Home first:** each app opens on what needs attention (low stock, expiring batches, open sessions, unpaid dues) rather than a wall of charts.
4. **Settings hold rare setup:** warehouses, payment methods, tracking defaults, loyalty rules, return policy.
5. **Global search and "+ New":** one search for products, contacts, documents; context-aware quick creation.
6. **Max three clicks** for frequent tasks: sell, add product, receive stock, record payment, process return.
7. **Switched-off features do not appear.**
8. Keep primary navigation stable and predictable.

### Suggested sidebars (guidance, not mandatory)

| App | Sidebar |
| --- | --- |
| POS | Register · Sales & Returns · Purchases & Returns · Products · Contacts · Reports · Settings |
| Inventory | Overview · Products · Stock (Movements, Counts, Transfers, Adjustments) · Purchases · Reports · Settings |
| Commerce | Home · Orders · Products · Customers · Storefront · Settings |
| CRM | Home · Contacts · Pipeline · Activities · Reports · Settings |

### Screen and workflow rules

- **Separate capability from complexity.** Batch tracking is powerful inside, but the user sees: enable batch tracking → receive stock → enter batch number and expiry → save. The system handles allocation and traceability.
- **Smart defaults:** default warehouse, payment methods, tax, tracking mode (none), currency, units, receipt settings.
- **Progressive disclosure:** show the 20% of fields most people need; the rest under "More options"/"Advanced".
- **Guided setup:** short wizards for first-time setup, activating Inventory, enabling tracking, loyalty, registers, multiple warehouses. Optional steps can be skipped.
- **One screen per job:** receiving, counting, returning each on one focused screen with one primary action.
- **Plain language:** "In stock", "Sold", "Expires soon", "Money owed to you"; explain unavoidable terms inline.
- **Same patterns everywhere:** lists, filters, statuses, buttons behave identically across apps — but workspaces are optimized per job (a checkout does not look like a CRM list).
- **Fast common actions:** search, scanning, quick-add, shortcuts. Confirm destructive, financial or stock-affecting actions; do not confirm safe reversible ones.
- Helpful empty states and inline help instead of manuals.
- **Test question:** *Could a shop owner without ERP training do this without help?* If not, simplify.

---

## 04. Shared product catalogue and variants

**A product is created once and reused by Commerce, POS and Inventory.** There is one canonical product record per organization. No "POS products", "Commerce products" or "Inventory products".

*Example:* create "Classic Black T-Shirt" in POS → it is selectable in Commerce and appears in Inventory; editing name, SKU, barcode, image or price reflects everywhere.

### Shared information

Name, description, SKU, barcode, images, category, brand, unit of measure, selling price, cost (permission-controlled), tax configuration, active/archived status.

### App-specific extensions (extend, never duplicate)

- **Commerce:** storefront visibility, SEO, online selling status, web description.
- **POS:** POS availability, quick-access/favourite, checkout presentation.
- **Inventory:** reorder level, tracking configuration, warehouse-level settings.

### Product types

| Type | Description | Stock tracked |
| --- | --- | --- |
| **Simple product** (default) | One sellable item | Yes (basic or advanced) |
| **Product with variants** | Parent with options such as size, colour | Per variant |
| **Service / non-stock** | Delivery, repair, etc. | No |
| **Bundle / kit** *(Phase 2)* | Products sold together | Derived from components |

Do not make users pick from a complicated list: default to simple and let them enable variants when needed.

### Variants

- Products **support variants**. (This supersedes the earlier baseline in which sizes/colours were separate product records.)
- The **parent** holds shared info: name, description, category, brand, images, tax, unit, app settings.
- **Attributes** (Size, Colour, Material, Capacity, Pack size, organization-defined) and values are defined on the product. The user previews combinations and selects which are actually sold; the system must not auto-create combinations the business does not sell.
- Each **variant** may have: unique SKU, unique barcode, selling price override, cost override (permission-controlled), image, weight/dimensions, status, reorder threshold, stock and tracking configuration. Anything not overridden is inherited.
- **Stock is tracked per variant** (and per warehouse when Inventory is active). Batch, serial and expiry tracking apply at variant level.
- The variant is what appears on receipts, movements, purchase orders and credit notes ("Classic Black T-Shirt — Black / M").
- POS: quick variant picker, or scan the variant barcode (a parent-only barcode prompts a concise option choice). Commerce: option selectors and per-variant availability. Inventory: stock per variant per warehouse. All use the same variant records.
- Archiving a parent archives its variants; archiving one variant hides only that combination. History is always preserved.
- Variants are optional; businesses not using them never see variant fields.

### Existing products

Existing standalone products stay valid and are never automatically merged. *(Phase 3)* An optional "group into one product with variants" tool, always with a preview, preserving SKUs, barcodes, stock and history.

### Units of measure and weighed items

- Each product has a unit (piece, kg, g, litre, metre, box). Fractional units allow decimal quantities.
- A product can be a **weighed item** for POS scales: price per unit weight, quantity from scale or manual entry.
- *(Phase 2)* Unit conversions (1 box = 12 pieces) for purchasing versus selling.

### Pricing

- Standard selling price and optional cost price per product/variant.
- *(Phase 2)* Price lists (retail, wholesale), promotional prices, customer-specific prices.

### Product rules

- Product identity is shared at organization level; SKU/barcode uniqueness is consistent across the organization.
- A product or variant created in one app is immediately available to others per permissions and channel settings. App visibility is not a separate record.
- Activating or deactivating an app never deletes shared products. App access controls capabilities, not product existence.
- Archiving preserves historical sales, purchases, returns and movements.
- CRM may show products in purchase history but never owns a catalogue.

### Product creation flow

1. Enter name. 2. Simple or enable variants. 3. Price and essentials. 4. SKU/barcode if available. 5. Stock tracking on/off. 6. Save. 7. Offer optional advanced setup (variants, batch, serial, expiry, warehouses, online listing) without blocking the save. The form adapts to the activated apps.

---

## 05. Inventory management and traceability

### 05.1 Basic inventory (included in POS and Commerce)

- One default stock location; opening quantity; stock on hand.
- Automatic deduction on POS sale and online order flow.
- Basic availability for Commerce; prevent or warn about overselling.
- Basic manual adjustment if the role permits; low-stock visibility.
- Simple reservation during the online order lifecycle, released on cancel/expiry.

Users must understand availability without learning warehouse concepts.

### 05.2 Advanced inventory (requires Inventory)

Multiple warehouses/locations, per-warehouse quantities, transfers, detailed movement ledger, purchase receiving, counts and adjustments with reasons, reorder/replenishment, valuation and advanced reports and permissions.

### 05.3 Upgrade behaviour (activating Inventory)

- Keep all products, identifiers, quantities and history.
- Map the basic stock context to the default warehouse through one clear setup step; explain it before the user confirms.
- Never silently reset quantities or create duplicate stock.
- POS and Commerce continue on the same products and stock.
- The UI explains the upgrade benefit without blocking ordinary sales or online orders.

### 05.4 Quantity concepts (consistent everywhere)

- **On hand:** physical quantity recorded at a location.
- **Reserved:** committed to orders but not yet dispatched.
- **Available:** on hand − reserved − any explicitly configured allocations.
- **Incoming:** expected from POs or transfers not yet received.
- **Outgoing:** allocated to transfers/shipments.

Basic screens show simple available quantity. Every stock change has a traceable source. No unexplained direct edits.

### 05.5 Movement ledger

Every movement records item/variant, quantity, source/destination, date, source document, user, reason, and batch/serial/cost layer where applicable. Types: opening stock, purchase receipt, POS sale, online reservation/fulfilment, customer return, supplier return, adjustment, count correction, transfer, damaged/expired/lost/scrap. Users can open any product/variant and see why its quantity changed.

### 05.6 Tracking modes (per product/variant; all optional)

| Mode | Meaning | Typical use |
| --- | --- | --- |
| **None** (default) | Quantity only | Most items |
| **Batch / lot** | Per-batch lot number, optional expiry, received date, supplier, cost | Food, cosmetics, medicine, chemicals |
| **Serial number** | One unique serial per unit | Electronics, appliances, warranty |

Rules:

- Defaults at organization and category level; override per product/variant. Users can disable tracking entirely.
- Tracked products capture batch/serial at receipt, transfer, count and sale (auto-selected where possible).
- **Batch:** lot number, received quantity, remaining quantity, receipt date, supplier/source, cost, optional manufacturing and expiry dates, stock per warehouse/location. History preserved after depletion. Expired or blocked batches cannot be allocated per policy.
- **Serial:** unique per product/variant, always quantity one; status (in stock / sold / returned / scrapped / repair); linked to sale, customer, return, warranty or supplier return; the same active serial can never be received or sold twice; lookup and full history; scanning at receipt and sale.
- **Traceability both ways:** from a batch/serial to all purchases, transfers, sales, returns; from a sale or purchase to the batches/serials involved (recalls, warranty).
- Expiry is available only on batch-tracked products and is optional.

### 05.7 Removal strategies (physical picking)

| Strategy | Meaning | Best for |
| --- | --- | --- |
| **FIFO** | Oldest received leaves first | General default |
| **LIFO** | Most recently received leaves first | Specific business needs |
| **FEFO** | Earliest expiry leaves first | Perishables |
| **Manual** | User picks batch/serial | Special cases |

- Configurable at organization, category, product; product overrides category overrides organization.
- FEFO is suggested by default for any product with expiry tracking.
- Expired stock is not sold or issued by default; override needs a specific permission and is logged.
- POS and Commerce never ask cashier or shopper to choose a batch unless manual selection is configured.
- LIFO availability is configurable per organization; do not assume it is permitted in every jurisdiction.

### 05.8 Costing and valuation (financial) — separate from picking

**Physical removal strategy decides which unit is picked. Cost-flow policy decides how cost of goods sold is calculated. They are related but never automatically identical.**

- Every receipt creates a **cost layer** (quantity, unit cost, date, batch/serial where applicable).
- Outgoing movements consume layers in the configured cost-flow order (FIFO first), producing cost of goods sold and valuation.
- Customer returns restore stock at the original cost layer when the original sale is known.
- Adjustments and transfers preserve cost; transfers carry cost layers.
- Cost is visible only to users with cost permission.
- Costs and layers are never edited as raw numbers; corrections use documented adjustments.
- LIFO as a financial valuation method must be validated against local accounting rules before enabling.
- *(Phase 3)* Average cost, landed-cost allocation (freight, duties) into layers.

### 05.9 Expiry alerts

Configurable warning window (e.g. 30 days) per organization/category/product. Shown on the Inventory home, as notifications, and in an "Expiring soon / Expired / Blocked" report with product/variant, batch, quantity, warehouse, days remaining, and quick actions (transfer, discount, scrap, return to supplier).

### 05.10 Multi-warehouse

- Multiple warehouses (shops, storerooms, distribution points) with addresses and optional zones/bins.
- Quantities per warehouse and in total. A default warehouse is auto-created so single-location businesses never see this.
- POS registers assign to a warehouse; Commerce can use one or more for fulfilment and availability.
- Warehouse-level permissions where required.

### 05.11 Transfer orders

Steps: source → destination → products/variants and quantities → submit/approve (if enabled) → dispatch → receive (full or partial) → record shortages/damage → complete. Statuses: Draft → *Waiting approval (if enabled)* → Confirmed/Ready → In transit → Partially received → Received; plus Cancelled. Hide unused statuses.

- Stock in transit is neither available in both warehouses nor lost.
- Batch, serial and cost layers travel with the transfer.
- Discrepancies become adjustments with reasons.
- *(Phase 2)* Transfers from replenishment suggestions.

### 05.12 Counts and adjustments

Full and cycle counts by warehouse/location, scanning support, expected vs counted, variance review, mandatory reason codes (damage, loss, found, expired, correction…), approval for material adjustments where configured, before/after audit. Never overwrite quantities silently.

### 05.13 Replenishment and low stock

Low-stock and out-of-stock lists; *(Phase 2)* reorder rules (min/max) and suggested purchase orders. Replenishment details are in Section 09.

### 05.14 Inventory home and product detail

- **Home (actionable):** total items, on hand, available, reserved, low/out of stock, stock value (if configured), pending receipts, pending transfers, expiring items (if enabled). Clicking a tile opens the filtered list.
- **Product detail tabs:** Overview, Stock, Movements, Batches/Serials (only when enabled), History.

### 05.15 Tools and reports

- Barcode/label generation and printing; scan for receiving, counting, transfers. *(Phase 2)* mobile warehouse screens.
- Reports: valuation (cost layers), stock by warehouse, low stock, expiry, movement history, batch/serial traceability. *(Phase 3)* ageing, ABC analysis, forecasting.

---

## 06. POS and retail operations

POS is optimized for speed at the counter. Layout is touch-friendly with large targets and works on tablet, phone and desktop.

### 06.1 Checkout

- **Scan:** camera, USB or Bluetooth; scan adds the item, scanning again increases quantity. A variant barcode adds that variant directly.
- **Search:** by name, SKU, barcode, variant attribute; typed-ahead.
- **Quick-add / favourites** pinned on the checkout screen (shared product's quick-access setting).
- **Touch grid and visual categories** with image tiles and breadcrumbs. Search and barcode always remain available.
- **Variant picker** in one tap.
- Line and cart **discounts** (amount or %), subject to permission and optional maximum limits.
- **Taxes** per shared product configuration; inclusive or exclusive per business settings.
- **Hold / recall** cart; order note and line note.
- **Receipts:** print, e-mail/SMS/WhatsApp share, reprint; include barcode and invoice number; layout configurable (business, tax, legal details).
- Clear subtotal, tax, discount, total; guest/walk-in checkout.
- *(Phase 2)* **Weight-scale integration:** read weight from a connected scale or enter manually (permission-controlled, audited); show captured weight before finalizing; price per kg/g/lb; barcode formats with embedded weight/price. Device and browser compatibility is a deployment requirement to test.
- *(Phase 3)* Offline-tolerant selling with sync; kitchen printing/table service are out of current scope.
- Basic stock status (in stock/low/out) on tiles and results.

### 06.2 Payments

- **Split payments** in any combination of cash, card, digital wallet/QR, store credit, and configured custom methods. Each payment line records method, amount, optional reference, and status.
- Payment methods are configurable (name, type, whether it affects the cash drawer).
- Cash: tendered amount, change due, quick-cash buttons. Non-cash overpayment is not allowed unless supported.
- Show remaining amount due; complete the sale only when payment rules are satisfied.
- **Partial payment / pay later** on credit when enabled and permitted; the remainder becomes customer due.
- Store credit is recorded as a payment line against the underlying store-credit ledger, not as cash.
- *(Phase 2)* Integrated card terminals.

### 06.3 Customers at the counter

- Search by name or phone; **quick-create** with just phone and/or name (more details later in CRM). It creates the shared contact.
- **Duplicate detection:** offer a likely match rather than silently creating a duplicate.
- Purchase history, due balance, store credit balance, and loyalty points visible per permission.
- Loyalty: balance, points earned on this sale, redeem option (toggle).

### 06.4 Sales return, purchase return and credit note

POS has **three separate documents** for returns and corrections. There is no combined "return/exchange" flow: a replacement item is always a **new, separate sale** (the cashier can ring it up right after the return and settle both together at the counter, but they stay two documents).

| POS menu item | What it records | Document created | Effect |
| --- | --- | --- | --- |
| **Sales Return** | Customer brings sold goods back | **Credit note** (always) | Stock restored per restock decision; refund, store credit or due reduction |
| **Purchase Return** | Business sends bought goods back to a supplier | **Debit note** | Stock reduced; supplier payable reduced or supplier credit created |
| **Credit Note** | Finds, prints and manually raises credit notes, e.g. a price or discount correction with no goods returned | Credit note | Reduces the original sale; settled by refund, store credit or due reduction |

**Sales return steps**

1. **Look up the original bill** by bill/invoice number (with fiscal year), receipt barcode, customer, phone or date.
2. Select items and quantities. A **reason is mandatory**. Returned quantity cannot exceed sold minus earlier returns.
3. Choose a **restock decision** per line: return to stock / not restockable / damaged (scrap). For tracked items (Inventory active) the returned batch or serial is recorded and validated.
4. The system creates a **credit note** with its own sequential number, the reference to the original bill, the reason and the tax split. The original sale is never edited.
5. Choose the **settlement**: refund to the original payment method(s), refund to store credit, or reduction of customer due.
6. Stock, customer history, loyalty points and the open register session's expected cash update automatically.
7. In IRD mode the credit note is sent to CBMS immediately (Section 06.7).

**Purchase return steps**

1. Choose the supplier and the original purchase/bill (a return without a reference bill needs a permission).
2. Select items, quantities and a **reason**. Returned quantity cannot exceed received minus earlier returns, and cannot exceed stock on hand.
3. The system creates a **debit note** with its own sequential number referencing the original purchase.
4. Stock decreases. With Inventory active, the matching batch/serial and cost layer are consumed at the original cost.
5. Choose the settlement: reduce the supplier payable, record supplier credit, or record a refund received from the supplier.
6. The return appears in the purchase return register and the supplier's history.

**Credit note screen**

- Searchable list of every credit note with number, date, original bill, customer, amount, settlement and IRD sync status; reprint (marked as a copy) and share.
- A user with permission can raise a credit note directly for a price, quantity or discount correction. It still references an existing bill, requires a reason, and never edits the bill.
- A credit note is a financial document; the refund is a separate payment line. Manual store-credit issue is a separate ledger entry, not a credit note.

**Rules:** refunds link to original payments where possible; if the original method cannot be refunded, explain the alternatives and record the chosen method; split-payment refunds are allocated across the original methods or chosen by the cashier within rules; cash refunds reduce the open session's expected cash. The return policy is configurable: return window (days), permitted refund methods, manager approval above a limit. Documents are never deleted; a wrong return is corrected by another documented entry. *(Phase 2)* Sales return without a reference bill (permission-controlled, manager approval, logged), **not available in IRD mode** for IRD-reportable sales because a CBMS credit note must reference an existing bill. *(Phase 2)* Warehouse-, batch- and serial-aware purchase returns in Inventory; the simple POS purchase return is Phase 1.

### 06.5 Register sessions and cash control

- Open a session with **opening float**; every cash sale, cash refund, cash-in and cash-out changes **expected cash**; non-cash payments are summarised by method.
- **Cash-in/out (petty cash):** amount, reason/category, user, timestamp, session, note.
- **Close:** enter closing cash count (optionally by denomination); the system shows expected vs counted and records the **discrepancy** with a note. Never silently adjust expected cash.
- **Shift summary:** opening float, sales total, transaction count, sales by payment method, returns/refunds, discounts, cash-in/out, expected vs counted, discrepancy, who opened/closed.
- **Discrepancy reports** by date, register, cashier.
- A closed session is immutable; corrections use documented, permitted adjustments.
- Sessions are a toggle: off for tiny shops, recommended for staffed shops.
- *(Phase 2)* multiple registers per store, cashier switching by PIN, manager approval for discrepancies.

### 06.5a Sales history and lookup

Filters by date, cashier, customer, payment method, status. Sale detail shows payment breakdown, returned/refunded status and linked credit notes.

### 06.5b Shifts, staff accountability and owner reports

Every cash movement belongs to one open **shift** and one **named staff member**. The business owner can always see who handled the cash, what they started with, what the system expects, what was counted, and why any difference exists. This extends 06.5 and is **Phase 1** unless marked otherwise.

**Who is using POS**

- Each staff member signs in with their own account; no shared logins. The register always shows the current cashier. *(Phase 2)* quick switching by PIN.
- A **shift** (register session) records the register, the staff member, **start time, opening balance, end time and closing balance**.
- One open shift per register at a time. A handover between staff is a close followed by a new open, never a silent switch mid-shift.
- Settings: require an open shift before selling (on for staffed shops); flag a shift left open beyond a set time.

**Opening**

- Staff count the drawer and enter the **opening balance** (optionally by denomination). The system suggests the cash left by the previous shift.
- If the count differs from the previous shift's carried-over cash, the difference is recorded with a reason and shown to the owner as an **opening difference**.
- The opening time, staff member and amount are stamped and cannot be edited afterwards.

**During the shift**

- **Expected cash** = opening balance + cash sales + cash due payments received + cash-in − cash refunds − cash supplier payments − cash-out − cash drops to safe or bank.
- Cash-in, cash-out and **cash drops** (cash moved to the safe or bank) need an amount, a reason and the staff member; each is stamped with the time. Non-cash payments are summarised by method and do not affect expected cash.
- Owners and managers see open shifts live, with the staff member, start time and expected cash so far.
- **Blind closing** (toggle, recommended): staff do not see the expected cash while counting, so the count is honest.

**Closing**

1. Staff enter the **closing balance**: the cash actually counted in the drawer (optionally by denomination).
2. Staff record how much stays in the drawer for the next shift and how much was dropped or deposited.
3. The system shows **expected cash, counted cash and the difference** with a status: **Matched**, **Over** or **Short**. A configurable tolerance (for example a few rupees) can accept tiny rounding differences, which are still recorded.
4. If the shift does not match, the staff member **must give a reason** (miscounted, wrong change, unrecorded expense, unrecorded refund, cash taken, other) plus a note before closing. The shift closes as **Mismatch – pending review**.
5. Staff confirm the count with their own sign-in. Optionally a manager does a second count for large amounts.
6. The closed shift is immutable.

**Why it does not match: the Explain difference view**

For any mismatch the owner or manager opens a view that lists every entry making up expected cash, line by line, and flags likely causes from the data:

- cash refunds, returns, credit notes and cancelled or reversed bills;
- cash-out, cash-in and cash drops, especially large or reason-less ones;
- manual discounts and price overrides, voided or edited items, held carts never completed;
- due payments and supplier payments taken in cash;
- sales whose payment method was changed, and entries made at unusual times;
- the opening difference carried from the previous shift, and rounding.

The system shows what contributed and what looks unusual; it cannot prove the true cause. The owner or manager decides.

**Owner review and accountability**

- For each mismatch the owner or manager can: **accept** (with a reason), **request an explanation** from the staff member, **record as staff-responsible shortage**, **write off**, or post a documented **adjustment** (for example a forgotten expense entry).
- Each decision is logged with who decided and when; nothing is deleted.
- A **staff cash accountability record** accumulates per staff member: shifts worked, hours, total sales, number of mismatches, total short and over, and repeated-mismatch trends *(trends: Phase 2)*. Recovering a shortage from pay is outside EcomEngine.
- Staff cannot edit or delete their own shifts, transactions or discrepancy records, and cannot close another person's shift without manager permission (logged).

**Reports and alerts to the business owner**

- **End-of-shift report**, sent automatically to the owner (in-app, e-mail; SMS/WhatsApp in Phase 2): staff member, register, start and end time and duration, **opening balance**, sales by payment method, returns/credit notes/refunds, discounts, cash-in/out and drops, **expected cash, closing balance, difference and status**, the staff member's reason, and counts of voids and cancellations.
- **Daily cash report** across all registers and staff.
- **Staff cash accountability report** per staff member and period.
- **Discrepancy report** by date, register, staff and review status, including reasons and the owner's decision.
- **Cash movement log** (cash-in, cash-out, drops) and **opening differences**.
- **Voids, refunds, credit notes and discount overrides by staff.**
- **Open shifts (live).**
- All reports filter by date, register, staff and status, and export to PDF and Excel. Owners and managers see everything; a cashier sees only their own shifts, and not expected cash under blind closing.
- **Alerts to the owner**, with configurable thresholds: shift opened or closed, shift left open too long, mismatch above a set amount, repeated mismatches by the same staff member, large cash-out, unusual number of voids or refunds, closing without a count.

**Rules**

- With shifts on, no sale or cash movement is possible without a staff identity and an open shift.
- Expected cash always equals the sum of ledger entries and is reproducible on demand.
- Every override and every review decision logs user, time and reason.
- In IRD mode, shift and cash corrections never alter issued bills; bills change only through credit notes (06.7).

### 06.6 When Inventory is active

POS additionally supports batch/serial choice at sale for tracked products, automatic selection by removal strategy, expiry warnings, and selling from the register's assigned warehouse. If Inventory is off or tracking is off for a product, none of this appears.

### 06.7 Nepal IRD-verified billing (CBMS)

POS includes an **IRD (Nepal) compliance mode** so a VAT-registered business can issue bills that meet the Inland Revenue Department's billing-software rules and report them to the **Central Billing Monitoring System (CBMS)**. It is an organization setting, recommended for VAT-registered businesses in Nepal; other markets do not see it. **The product may be described as "IRD-verified" only after formal IRD approval. The list below is the engineering target, and the product owner must confirm current requirements with IRD, because they can change.**

**What IRD mode does**

- **Real-time reporting.** Each issued bill is posted to CBMS when issued, and each credit note (sales return) when created. IRD's published API uses one endpoint for bills and another for bill returns (credit notes). Endpoint URLs, username, password and seller PAN are per-organization configuration (sandbox and production), never hard-coded.
- **Locked bills.** An issued bill cannot be edited or deleted. Corrections are made only through a credit note that references the original bill and records the reason.
- **Sequential numbering** of bills and credit notes per fiscal year, with no gaps and no reuse. Fiscal year and document dates are stored and printed in **Bikram Sambat (BS)**; the Gregorian date is kept alongside.
- **VAT buckets on every bill:** taxable (13% VAT), tax-exempt, and zero-rated/export, with the amounts CBMS expects (total, taxable amount, VAT, exempt, export; excise and other levies where applicable). Buyer name and PAN are captured when required.
- **Credit note fields:** original bill number, credit note number and date, reason for return, and the same amount split. CBMS rejects a credit note for a bill it does not hold ("bill does not exist"), so credit notes always reference an issued, reported bill.
- **Never block the counter.** CBMS monitors bills; reporting must not stop selling. If the network or CBMS is down, the bill is issued, queued, and retried automatically with back-off.
- **Sync status** on every bill and credit note: pending, synced, or failed (with the CBMS result code and message). A Sync Monitor lists pending and failed items and lets an authorized user retry. A "bill already exists" response is treated as already synced, never as a new bill.
- **Reprints** are clearly marked as copies and the print count is recorded; the bill layout carries the required business and tax details and a verification QR code.
- **Audit log** of every bill, credit note, print, sync attempt and user.

**Registers and reports in IRD mode**

Sales register, sales return (credit note) register, purchase register, purchase return (debit note) register, and a CBMS sync report, exportable to Excel in IRD's prescribed formats. IRD's portal also accepts uploaded sales, sales return, purchase and purchase return files, so POS can export those. Confirm with IRD whether any purchase-side data must also be posted in real time.

**Effect on other POS rules**

- Sales return and credit note require a reference bill (Section 06.4); sales return without a receipt is disabled for IRD-reportable sales.
- Cancelling a bill is not a delete: the bill stays in the registers and is reversed by a credit note.
- Register sessions, split payments and discounts work as usual; the bill shows the payment breakdown.
- If the online store must issue VAT bills, Commerce should use the same numbering and reporting engine (open question for the product owner).

**To confirm with IRD or a Nepal tax consultant before launch**

- Whether the business falls under mandatory billing-software or e-billing thresholds.
- The current CBMS API version, endpoints and field list, and the printing rules (copy-of-original marking, mandatory bill text and layout).
- The approval process for billing-software vendors and what the certification test checks.
- Handling of offline periods and the deadline for late sync.
- Purchase-side reporting obligations.

---

## 07. Commerce and online selling

### 07.1 Store management

Store setup and identity; themes and customization; product and variant publishing; categories and collections; images and descriptions; store navigation and pages; domain settings where supported; mobile-friendly shopping; basic analytics and order overview. A merchant never configures ERP or warehouse concepts to launch.

### 07.2 Shared products and variants

- Uses the shared catalogue. A product created in Commerce is the same record in POS and Inventory.
- Commerce-specific fields (visibility, SEO, storefront description, published status) extend the shared product.
- Variant options and SKUs are shared. A product can be hidden from the storefront but sellable in POS.
- Product pages show **variant selectors** and per-variant availability.

### 07.3 Basic stock

Basic quantity and availability; enable/disable stock tracking per product; prevent or warn about overselling per store settings; reservation during the order lifecycle; release on cancel/expiry; update after fulfilment, cancellation, return or adjustment; simple low/out-of-stock status. No duplicate or negative movements from reservations and releases.

### 07.4 Handoff to Inventory

When Inventory is active: availability comes from the configured warehouse(s); fulfilment chooses a warehouse by configured rules and permissions; batch/serial requirements and expiry-aware (FEFO) allocation apply without exposing complexity to shoppers. Commerce never creates its own advanced inventory data and shows no warehouse/lot/serial/transfer controls when Inventory is off.

### 07.5 Order lifecycle

Statuses (names refinable): New/pending → Confirmed → Processing → Ready to ship → Shipped → Delivered/completed; plus Cancelled and Returned/partially returned. **Payment status is tracked separately from fulfilment status** (e.g. confirmed but unpaid for cash on delivery). The system records orders against shared products/variants, links or creates the shared contact, reserves or deducts stock per configuration, tracks payment method and status, supports partial fulfilment (when introduced), preserves history and status changes, and updates POS availability.

### 07.6 Payments, customers and returns

- Payment gateways and cash on delivery where configured.
- Customer accounts and order history link to the shared contact. Match by phone/email carefully; offer duplicate resolution when uncertain. Respect marketing consent and communication preferences.
- **Online returns** use the same credit note / refund / store credit rules as POS: return request, reason, item and quantity, status, refund or store-credit outcome, link to original order and payment, stock disposition on receipt. POS and Commerce must never create conflicting return records for the same order; a return started in one app is visible to the other.

### 07.7 Growth features

*(Phase 2)* discount codes and promotions, shipping methods and rates, abandoned-cart recovery, store credit and loyalty online (same balances as POS). *(Future)* marketplaces and advanced shipping integrations.

---

## 08. CRM and relationship management

CRM is the full relationship application. It owns the richer customer and supplier experience; other apps keep lightweight contact actions close to their workflows, all over the same shared records.

### 08.1 Shared contacts

- **One record per person/business.** Roles: customer, supplier, lead/prospect, business partner, other configurable types. A contact can hold several roles.
- A contact created in POS, Commerce, Inventory or CRM is immediately the same record everywhere (CRM access permitting).
- **Profile:** name/business, phone, email, addresses, roles, tags, notes, assigned owner, communication preferences and marketing consent, transaction history, due/payable summary (permission-controlled).
- **Duplicate detection and merge:** match carefully by phone/email, offer a safe match instead of creating a duplicate, and when merging preserve all transaction history and relationships.
- Updating a contact preserves history. Contact updates reflect in every app.
- A user without CRM access can still use the lightweight contact features in POS per their POS permissions.

### 08.2 Customer 360 *(Phase 2, progressive)*

Contact info; POS purchase history; Commerce order history; returns and refunds; customer dues; store credit balance; loyalty points and activity; notes, tasks, follow-ups; communication history where permitted. **Keep dues, store credit and loyalty points visibly separate.**

### 08.3 Supplier relationship view

Supplier details; purchase history; bills and purchase references; payments made; outstanding payable; notes and follow-ups; products supplied where available. Inventory and POS link to this same supplier record.

### 08.4 Leads, opportunities, pipeline, activities *(Phase 3)*

Leads and qualification; opportunities/deals; a simple visual pipeline with stages; tasks, reminders, calls, meetings, follow-ups; ownership and assignment; notes and activity timeline; lead-to-customer conversion without losing history. These are optional: a retail shop must never be forced to configure a pipeline to use contacts. Basic notes, tasks and follow-ups are available earlier *(Phase 2)*.

### 08.5 Segmentation and campaigns

*(Phase 3)* Segments such as top spenders, inactive customers, customers with dues; simple campaign lists. *(Future)* E-mail/SMS/WhatsApp campaigns and automation rules. Marketing consent and communication preferences are always respected.

### 08.6 Loyalty management

- **CRM manages, POS and Commerce apply.** POS/Commerce can run a simple earning and redemption rule without CRM (Phase 1). CRM adds tiers, campaigns, expiry *(Phase 3)*.
- Earn rule (e.g. 1 point per currency unit, or per product/category); redeem rule (e.g. 100 points = 1 currency unit).
- Points are earned on completed sales and reversed proportionally on returns. Redemption is a payment line.
- Every change is a ledger entry (earned, redeemed, adjusted, reversed, expired) tied to a source document. Balances are never edited directly.

### 08.7 CRM simplicity

Easy search; most relevant information first; advanced sections hidden when unused; POS quick-create stays short. CRM owns relationship data, never product or stock management.

---

## 09. Purchasing and supplier management

### 09.1 Two levels

- **POS simple purchase entry:** search or quick-create a supplier, select shared products/variants, record received quantity and cost, mark the bill paid / partly paid / unpaid, record supplier payments. Basic stock increases. No warehouses, lots or serials.
- **Inventory purchasing (full):** supplier from shared contacts; purchase orders; full and partial receipts; goods receipt notes; supplier bills; supplier returns (debit notes) *(Phase 2)*; reorder points and suggested replenishment *(Phase 2)*; landed cost *(Phase 3)*; purchase history by supplier and item.

For advanced needs, POS guides the user to Inventory but never forces them out for a simple purchase.

### 09.2 Receiving

- Receive against a PO; full or partial.
- For tracked products capture **batch/lot, expiry or serial numbers** at receipt (scan or type; bulk entry for serials).
- Receipt increases stock in the chosen warehouse, creates a **cost layer**, and updates the supplier payable if a bill exists.
- Expiry alert thresholds apply automatically to new batches.

### 09.3 Supplier balances

Supplier payable = billed/received but unpaid. Payments (full or partial) are recorded against the supplier and optionally allocated to bills. Supplier credit from returns/debit notes *(Phase 2)* is a separate balance.

---

## 10. Financial transactions and balances

These rules are operational, not accounting. A full ledger, reconciliation and financial statements belong to a future Books/Finance app, which must consume the existing POS, Commerce and Inventory records without rebuilding them.

### 10.1 Distinct balances (never mix)

| Balance | Meaning | Who owes whom |
| --- | --- | --- |
| **Customer due (receivable)** | Credit sale or partial payment | Customer owes the business |
| **Store credit** | Value held for the customer (return, deposit, gift, goodwill) | Business owes the customer; spendable only in-store/online |
| **Loyalty points** | Reward points | Reward balance, not cash |
| **Supplier payable** | Purchases billed but unpaid | Business owes the supplier |
| **Supplier credit** *(Phase 2)* | Debit note from a supplier return | Supplier owes the business |
| **Cash in register** | Expected drawer cash per session | — |
| **Payment-provider settlement** | Online gateway balances | — |
| **Inventory value** | Stock valued from cost layers | — |

Every balance is **derived from append-only ledger entries** tied to source documents. Manual changes are allowed only as recorded adjustments with a reason and user identity, and only with permission.

### 10.2 How events affect balances

| Event | Effect |
| --- | --- |
| Cash/card/wallet sale paid in full | No due; cash affects expected drawer cash |
| Credit sale / partial payment | Remainder increases customer due (subject to permission and credit limit) |
| Payment received on due | Reduces customer due (optionally allocated to invoices) |
| Sale paid with store credit | Reduces store-credit balance; not a cash movement |
| Loyalty redemption | Reduces points; recorded as a payment line |
| Return settled by refund | Credit note created; refund per original method (cash refund reduces expected cash) |
| Return settled to store credit | Credit note created; store-credit balance increases |
| Return of a credit sale | Credit note reduces customer due first (per settlement choice) |
| Partial refund | Credit note for the returned value only; remainder of the sale stands |
| Supplier bill / receipt | Increases supplier payable and stock/cost layer |
| Supplier payment | Reduces supplier payable |
| Supplier return *(Phase 2)* | Debit note; reduces payable or creates supplier credit; reverses stock |
| Manual adjustment | Separate ledger entry with reason, user, permission |

### 10.3 Core rules

- Never delete or rewrite the original sale to represent a return.
- **A credit note is a financial document/adjustment; it is not the same as a cash refund.**
- Cash overpayment produces change; non-cash overpayment is not allowed.
- If payment is below total and credit is not allowed for the customer, the sale cannot complete.
- Credit limits (organization or per customer, toggle) warn or block per configuration.
- Distinguish clearly: credit sale, payment received, supplier bill, payment made.
- Permissions gate: credit sales, receiving due payments, supplier payments, issuing/adjusting store credit, loyalty adjustments, refunds to cash.
- Overrides (expired-stock sale, excess discount, manual balance change, return without receipt) always log user, time and reason.
- Record durable references for sales, purchases, payments, returns, refunds, credit notes, store credit, stock movements, register cash movements: reference, date, organization, user, status, links.

---

## 11. Cross-application workflows

Workflows must be implemented end to end, not as isolated features.

**Master chain:** Purchase Order → Goods Received → Batch Created → Cost Layer Created → Stock Updated → Supplier Bill → Supplier Payment → Inventory Valuation.

### Flow A — Create a product once

1. Create in POS, Commerce or Inventory. 2. Saved to the shared catalogue. 3. Available in other activated apps per permissions and settings. 4. Never re-created.

### Flow B — POS sale

1. Cashier selects shared products/variants (scan/search/grid). 2. Payment lines recorded. 3. Sale recorded. 4. Basic stock reduced, or the Inventory workflow updated (batch/serial, cost layers). 5. Customer history updated if a customer is selected. 6. Credit sale increases due. 7. Loyalty earned. 8. Cash payments affect the open session. 9. Commerce availability updates. 10. The sale record is reusable by a future Finance app.

### Flow C — Commerce order

1. Customer places order. 2. Shared products/variants used. 3. Availability checked; stock reserved or deducted per configuration. 4. Shared contact linked or created. 5. Payment status tracked separately. 6. On fulfilment stock updates once. 7. POS availability updates.

### Flow D — Purchase and supplier (simple)

1. Select/create supplier. 2. Record purchase/bill. 3. Stock increases. 4. Supplier history and payable updated. 5. Supplier visible in CRM.

### Flow E — Activate Inventory

1. Activate from the marketplace. 2. App explains what unlocks. 3. User confirms initial warehouse mapping. 4. Products, quantities, history stay connected. 5. POS and Commerce keep working. 6. Advanced operations move to Inventory.

### Flow F — Sales return and credit note

1. Look up the original sale. 2. Select items, quantities, reason; identify batch/serial if tracked. 3. Create credit note. 4. A replacement item is a new, separate sale (no netting inside the return). 5. Choose settlement (original method / store credit / due reduction). 6. Stock updated per restock decision; cost layer, batch, serial restored if known. 7. Loyalty reversed proportionally. 8. Customer history updated; cash refunds hit the open session.

### Flow G — Register session

1. Open with float. 2. Sales, returns, refunds, cash-in/out recorded. 3. Count the drawer. 4. See expected vs counted and discrepancy; add note. 5. Generate shift summary; session closes immutably. 6. Managers view session and discrepancy reports.

### Flow H — Inter-warehouse transfer

1. Create transfer A → B (batch/serial by strategy or manual). 2. Dispatch: stock leaves A and shows in transit. 3. B receives fully or partly. 4. Stock, cost layers, batches, serials carry across. 5. Discrepancies recorded as adjustments with reasons. 6. POS/Commerce availability reflects assigned warehouses.

### Flow I — Selling a tracked product

1. Scan/select a tracked product (Inventory active). 2. Batch items: strategy (e.g. FEFO) picks automatically; warn near expiry; block expired unless permitted. 3. Serial items: cashier scans/selects the serial. 4. Sale records batch/serial and consumes the matching cost layer. 5. Batch/serial linked to customer for returns, recalls, warranty. 6. With Inventory off or tracking off, none of this appears.

### Flow J — Receiving with batch/serial

1. Open PO (or POS simple purchase). 2. Enter received quantities. 3. Enter/scan batch, expiry, serials for tracked products. 4. Stock increases; cost layer created. 5. Payable updated if a bill exists. 6. Expiry alerts apply.

### Flow K — Add CRM later

1. Existing POS/Commerce contacts appear in CRM. 2. Online customers matched or linked carefully (duplicates offered, never silently merged). 3. Dues, store credit, loyalty remain separate. 4. New CRM contacts appear in POS/Commerce.

### Flow L — Purchase return and debit note

1. Select the supplier and original purchase; choose items, quantities and a reason. 2. A debit note is created with its own sequential number. 3. Stock reduces (batch/serial and cost layer consumed at original cost when Inventory is active). 4. Supplier payable is reduced, supplier credit recorded, or a supplier refund received. 5. The return appears in the purchase return register and supplier history.

### Flow M — IRD bill and credit note (IRD mode)

1. The sale completes and the bill takes the next sequential number for the BS fiscal year. 2. The bill is locked and printed. 3. The bill is posted to CBMS in real time; status shows pending, synced or failed. 4. On failure it is queued and retried while selling continues. 5. A sales return creates a credit note referencing the bill and reason, posted to CBMS the same way. 6. Registers and the sync report reflect both.

---

## 12. App activation, pricing, subscriptions and permissions

### 12.1 Independent subscriptions

**Each app — Commerce, POS, Inventory, CRM — has its own pricing and its own subscription.** An organization can subscribe to any one or any combination.

- Each app has its own plans/tiers, billing cycle, trial, and billing status. Exact prices, tiers and limits are commercial decisions and must be **configuration, not hard-coded**.
- Plan limits are parameters (examples: users, registers, warehouses, products, orders, contacts, advanced-feature availability). Do not bake plan names or numbers into business logic; read entitlements.
- Optional bundle or multi-app discounts may exist but must not change feature boundaries.
- Subscription is managed per organization in the **App Marketplace** (browse, compare, activate, upgrade, downgrade, manage billing). Billing lives in the Marketplace, not inside app workspaces beyond contextual upgrade prompts.
- Expected packaging (commercial details may evolve):
  - **POS:** checkout, shared products, basic stock, lightweight customers/suppliers, basic dues/payables, sales and purchase returns, credit/debit notes, sessions, store credit and loyalty (simple), and IRD (Nepal) billing compliance where the plan includes it.
  - **Commerce:** storefront, orders, shared products, basic online stock, online returns.
  - **Inventory:** advanced stock — warehouses, transfers, batch/serial/expiry, removal strategies, cost layers, purchasing, counts, replenishment.
  - **CRM:** contact workspace, Customer 360, pipeline, segmentation, loyalty management.

### 12.2 Three separate checks

1. **Activation/subscription entitlement:** the organization has the app (and the plan includes the feature).
2. **User permission:** the individual may use it.
3. **Feature toggle:** the organization turned the feature on.

All must pass. A user who cannot access CRM still uses the limited customer features in POS per POS permissions.

### 12.3 Upgrade, downgrade and deactivation

- Preserve all records and identifiers on activation, upgrade, downgrade or deactivation.
- **Before downgrading or deactivating**, show which workflows become unavailable and confirm that existing records remain readable/accessible. Never delete shared products, contacts, stock or history.
- Records created with an advanced feature (batches, serials, cost layers, warehouses) stay intact; new transactions fall back to what the remaining plan supports. Deactivating Inventory must not silently lose multi-warehouse stock; require an explicit consolidation step first.
- Plan limits that are exceeded after a downgrade block *creating new* items of that kind, never reading or selling existing ones.
- **Never block a core workflow to advertise an upgrade.** When a user meets an unactivated capability, explain what it does, why it may help, and which app/plan unlocks it.
- Grace periods and failed-payment handling must keep selling and order processing available; restrict advanced/administrative features first.

### 12.4 App Marketplace vs App Launcher

- **Marketplace:** discover, compare, activate, upgrade, manage subscriptions and billing, read included vs advanced capabilities.
- **Launcher:** open activated apps, switch organizations, account/profile settings, shared notifications. **Not** a second dashboard.
- Each app has its own home, navigation, settings, help and onboarding, plus global controls (organization switch, profile, notifications, launcher). Switching apps never requires a new login.

### 12.5 Organization, users and roles

A user may belong to several organizations, have access to selected apps only, and hold different roles per app.

| Area | Example permissions |
| --- | --- |
| POS sales | Create sale, discount up to a limit, override price, hold/recall |
| POS payments | Accept each method, record credit sale, receive due payment, use store credit, redeem points |
| Returns | Process return/exchange, refund to cash, refund to store credit, return without receipt, approve above a limit |
| Register | Open/close session, cash-in/out, view shift summary, view/approve discrepancies, view all sessions |
| Inventory | View stock, adjust, run counts, create/receive POs, create/receive transfers, view cost and valuation |
| Tracking | Assign/edit batch and serial, sell expired stock (override), change tracking mode |
| Products | Create/edit products and variants, edit prices, view cost |
| Contacts | Create customer/supplier, view sensitive details, adjust store credit or loyalty, edit credit limits |
| Commerce | Manage storefront, fulfil orders, process online returns |
| Settings | Payment methods, warehouses, tracking defaults, loyalty rules, return policy |
| Billing | View and manage subscriptions (organization admin) |

---

## 13. Reporting, analytics and notifications

- **Home screens are actionable summaries**, not analytics walls; each tile opens a filtered list.
- **POS:** shift summary, sales history, discrepancy report, payment-method breakdown, returns/refunds, discounts, cashier performance *(Phase 2)*.
- **Inventory:** valuation, stock by warehouse, low stock, expiry, movement history, batch/serial traceability; *(Phase 3)* ageing, ABC, forecasting.
- **Commerce:** order overview, basic storefront analytics, abandoned carts *(Phase 2)*.
- **CRM:** contact growth, dues overview, segments *(Phase 3)*, pipeline reports *(Phase 3)*.
- Reports respect permissions (e.g. cost and valuation need cost permission). Reports must reconcile with underlying transactions.
- **Notifications:** low stock, expiring/expired batches, open or unclosed sessions, register discrepancies, overdue customer dues, supplier payables due, pending transfers/receipts, failed payments/subscription alerts. Shared notifications surface in the launcher; detail lives in the owning app.
- Cross-business analytics or BI is *Future*.

---

## 14. Feature configuration and optional capabilities

Advanced features are **opt-in**. Each toggle has a clear name, a one-line explanation, and a safe default.

| Feature | Toggle level | Default | Requires |
| --- | --- | --- | --- |
| Product variants | Per product | Off (simple product) | Core catalogue |
| Bundles/kits | Per product | Off | Core catalogue (Phase 2) |
| Batch / lot tracking | Per product, org default | Off | Inventory |
| Expiry dates | Per product (batch tracking on) | Off | Inventory |
| Serial tracking | Per product, org default | Off | Inventory |
| Removal strategy (FIFO/LIFO/FEFO/Manual) | Org, category, product | FIFO (FEFO suggested with expiry) | Inventory |
| FIFO cost layers/valuation | Organization | On when Inventory is active | Inventory |
| LIFO valuation | Organization | Off; validate locally | Inventory |
| Multi-warehouse and locations | Organization | Off (one default location) | Inventory |
| Expiry alerts | Organization | On when expiry is used | Inventory |
| Transfer approvals | Organization | Off | Inventory |
| Credit sales / customer due | Org and user permission | Off | POS |
| Customer credit limit | Org / per customer | Off | POS |
| Store credit | Organization | Off | POS or Commerce |
| Loyalty points | Organization | Off | POS or Commerce (rules managed in CRM when active) |
| Split payments | Organization | On | POS |
| Register sessions | Org / per register | Off for tiny shops; recommended for staffed shops | POS |
| Weight-scale items | Per product | Off | POS |
| Returns without receipt | Org and user permission | Off | POS |
| Sales pipeline | Organization | Off | CRM |

### Toggle rules

- Turning a feature **on** never deletes or rewrites data.
- Turning a feature **off** hides it from workflows but **keeps all recorded data**. Warn the user if existing stock or documents depend on it.
- **Enabling tracking on a product that already has stock** runs a short setup step: the user assigns existing quantity to a batch or enters serials so quantities stay correct. Never silently create or lose stock.
- **Disabling tracking** stops asking for batch/serial in new transactions; historical records stay for traceability.
- Defaults at organization level, overridable per category or product.
- A tracked product can always be sold in POS; automatic selection by the removal strategy keeps the counter fast.
- A toggle that depends on an app or plan the organization lacks is not shown; instead the app explains the benefit and which app unlocks it (see 12.3).

---

## 15. Data integrity and audit requirements

- **Append-only ledgers:** stock movements, cost layers, customer account, store credit, loyalty points, supplier account, register cash movements. Corrections are new entries, never edits.
- **Idempotent, exactly-once effects:** a sale, return, receipt, transfer or reservation updates the correct stock record exactly once; retries and double-clicks must not duplicate movements, payments or points.
- **No negative stock** unless the organization explicitly allows it; reservations and releases must never create negative movements.
- **Immutability:** closed register sessions, finalized sales, issued credit notes and completed receipts are immutable; changes go through documented adjustments with permission.
- **Audit trail:** every record stores user, timestamp, source document, and reason where applicable; overrides are logged (see Section 10.3). Before/after values for adjustments and counts.
- **Referential integrity:** returns link to a sale or a documented, permission-controlled exception; credit notes link to the original sale; refunds link to original payments where possible; serials unique per active unit; archived products keep history.
- **Consistency across apps:** shared products, variants, contacts and transaction history are one source of truth; a change in one app is reflected in the others.
- **Derived balances:** stock, dues, credit, points, payables and cash totals must be reproducible by summing ledger entries; reconcile on demand.
- **Multi-organization isolation:** data never leaks between organizations.
- **Privacy and consent:** sensitive contact data is permission-controlled; marketing consent is stored and honoured.
- **Concurrency:** two cashiers/warehouses acting on the same stock must not oversell or double-allocate a batch or serial.
- **Durability of references:** every document has a unique reference number; receipts carry a barcode.

---

## 16. Technical and implementation boundaries

This section is deliberately light: it is not a technology or schema decision.

- Do not introduce new technology, modules or abstractions unless requested; reuse what exists.
- **Preserve and extend existing functionality** (Commerce already exists; keep working POS/Commerce features).
- Conceptual record map (for planning only):
  - **Organization** → users, activated apps, subscriptions/entitlements, warehouses, payment methods, settings.
  - **Product** → optional **Variants** (SKU, barcode, price, cost, tracking mode).
  - **Contact** → roles, addresses, balances (due, store credit, loyalty, payable), history.
  - **Warehouse** → optional Locations; **Stock** per product/variant (and per batch/serial when tracked).
  - **Batch/Lot**, **Serial number**, **Cost layer**, **Stock movement** (with source document, user, time, reason).
  - **Sale** (POS or online order) → lines, payment lines; may link to a contact and register session.
  - **Return / Credit note** → linked to the original sale.
  - **Purchase order / Goods receipt / Supplier bill** → supplier; creates movements, cost layers, payables.
  - **Transfer order**, **Register session**, **Ledgers**.
- **Entitlement service:** features read plan entitlements (Section 12); never hard-code plan names, prices or limits.
- Hardware (scanners, scales, printers, card terminals) is a deployment dependency that must be tested; provide manual fallbacks.
- Design the POS sale and stock ledger so a future Books/Finance app can consume them without redesign.
- Where behaviour is ambiguous, choose the simpler option, state the assumption, and ask the product owner before building anything that conflicts with the golden rules.

---

## 17. MVP and development roadmap

Advanced capabilities are **not** all first-release. Each phase must deliver complete, usable workflows; never ship a half-built feature as done.

### Phase 1 — MVP (essential usable workflows)

Shared product catalogue (simple products, units, services); shared contacts; basic stock in POS and Commerce; POS checkout (scan, search, quick-add, touch grid, discounts, tax, hold/recall, receipts); **split payments**; quick customer creation and duplicate check; credit sales, partial payments, due balances; simple purchase entry with supplier payable, purchase returns and debit notes; **receipt lookup and returns → credit notes → refunds/store credit**; register sessions with float, cash-in/out, closing count, discrepancy, shift summary; simple store credit and loyalty; Commerce storefront, orders, order lifecycle with separate payment status, variants on the storefront; **variants** across apps; app launcher; marketplace with **per-app subscriptions**; permissions and audit foundation.

**Nepal market:** IRD-verified billing with CBMS reporting (Section 06.7) is part of Phase 1 for POS sold in Nepal, because it gates legal use by VAT-registered businesses.

### Phase 2 — Advanced retail and inventory

Inventory app: multi-warehouse, transfer orders, purchase orders and receiving, stock counts and adjustments, reorder/replenishment, batch/serial- and warehouse-aware purchase returns; **batch/lot with expiry and alerts**, **serial tracking**, **FIFO/LIFO/FEFO removal**, **FIFO cost layers and valuation**, traceability reports; kits/bundles, unit conversions, price lists, promotions; weight-scale integration; returns without receipt; multiple registers and PIN switching; mobile warehouse screens; Customer 360 and basic CRM notes/tasks; Commerce discount codes, shipping, abandoned carts, online loyalty/store credit; card terminals.

### Phase 3 — Advanced CRM, automation, analytics

Leads, opportunities, pipeline; segmentation and campaign lists; loyalty tiers and campaigns; landed cost and average costing; ageing, ABC, forecasting; offline POS; group-into-variants tool; richer reporting.

### Future

Accounting/Books, manufacturing, marketplaces, advanced shipping integrations, e-mail/SMS/WhatsApp automation, BI.

*Weight-scale integration may move into Phase 1 if the first target customers need them. Re-order by customer demand, correctness and ability to deliver a simple experience.*

---

## 18. Business scenarios

Use these for design and testing.

- **A — Small shop, POS only.** Creates products, adds opening stock, creates a walk-in customer at checkout, takes cash/card/wallet, makes a credit sale, records a partial payment later, creates a supplier during a simple purchase, sees dues and payables, closes the register and reviews the discrepancy. Needs neither CRM nor Inventory.
- **B — Online merchant, Commerce only.** Creates a product with variants, images, basic stock; publishes; receives an order; handles payment or cash on delivery; reserves/updates stock; fulfils; sees customer history. No warehouse concepts.
- **C — Retailer adds Inventory.** Existing products, variants and quantities appear; guided warehouse setup; batch tracking for expiry goods; serials for electronics; transfer between branches; POS and Commerce keep the same catalogue and correct availability. No re-entry.
- **D — Retailer adds CRM.** POS customers and suppliers appear; online customers matched carefully; owner sees Customer 360 with purchases and returns; adds notes and follow-ups; new CRM contacts appear in POS; dues, store credit and loyalty stay separate.
- **E — Variants everywhere.** "Classic T-Shirt" with Black/White × S/M, each with SKU and stock; selectable in POS and storefront, tracked in Inventory, recorded as the exact variant in sales and purchases. Created once.
- **F — Sales return with credit note.** Customer returns a T-shirt (paid cash + store credit) because it is the wrong size: receipt lookup, credit note issued (synced to CBMS in IRD mode), refund split back to cash and store credit, stock restored per restock decision, loyalty reversed, session cash updated. The larger size is sold as a separate new sale.
- **G — Perishable goods.** Receive 3 batches with different expiries; POS sells FEFO automatically; near-expiry alert triggers a transfer/discount; an expired batch is blocked; traceability finds all customers of one batch.
- **H — Subscription changes.** A business subscribes to POS only, adds Inventory later, then drops Inventory: records remain, advanced actions stop, consolidation step prevents lost warehouse stock, selling never stops.

---

## 19. Functional acceptance criteria

### Platform

- A product created in any authorized app is the same product in all others; variants are shared and per-variant stock is exact.
- A customer or supplier created in any app is the same shared contact everywhere.
- POS completes everyday sales without CRM or Inventory; Commerce operates with basic stock without Inventory.
- Advanced stock features require Inventory activation; activating it unlocks them on existing data without a second catalogue.
- Each app has its own pricing and subscription; entitlement, permission and toggle are checked separately; downgrade/deactivation preserves data and never blocks core selling.
- Apps are separate, purpose-built experiences; switching apps needs no new login.
- Permissions are enforced in every app and workflow; no silent duplication of products, contacts, stock or balances.

### Products and variants

- Simple products need no variant setup; existing simple products keep working.
- Each sellable variant has its own SKU/barcode/stock; the variant selected in a sale is the variant whose stock changes.
- The user can choose which combinations are sold; none are auto-created unnecessarily.

### Inventory

- Batch, serial and expiry tracking are optional per product, can be disabled, and only appear when enabled.
- Expiry alerts and FEFO use real expiry dates; expired stock is not sold unless permitted and logged.
- FIFO cost layers are created at receipt and consumed on outgoing movements; valuation derives from them; costs are never edited as raw numbers.
- Removal strategy and cost-flow policy are configured and applied separately.
- Transfers keep source, destination, in-transit, received and discrepancy data consistent, with batches, serials and costs carried.
- Counts and adjustments are auditable; a sale, return, receipt or transfer updates the correct stock exactly once.

### POS

- Cashier finds products by barcode or search; variant selection is fast and unambiguous; checkout is touch-friendly.
- Split payment lines reconcile to the amount due; change is correct.
- Receipts are found by barcode or invoice number; returns never exceed returnable quantity; refunds and store credit link to the original sale; a credit note exists for every return.
- Customer due, store credit, loyalty and supplier payable are separate, ledger-based and traceable.
- Register float, cash movements, closing count and discrepancy are traceable; closed sessions are immutable; shift summaries reconcile with transactions.

* **IRD mode:** every issued bill and credit note is posted to CBMS and shows its sync status; failures retry automatically and never block selling.
* Issued bills and credit notes cannot be edited or deleted; numbering is sequential per BS fiscal year with no gaps.
* A credit note always references an existing reported bill and a reason; a debit note references an existing purchase unless permitted.
* Sales return, purchase return and credit note are separate screens and documents; there is no combined exchange flow.

- **Shifts:** every shift records staff, start time, opening balance, end time and closing balance; expected cash reconciles to the underlying transactions; the system shows Matched, Over or Short.
- A mismatched shift cannot be closed without a reason, closes as pending review, and the owner can accept, request an explanation, record a shortage, write off, or adjust, with every decision logged.
- The Explain difference view lists every entry in expected cash and flags refunds, voids, cash-out, overrides and opening differences.
- The owner receives the end-of-shift report, and mismatch and open-shift alerts, and can run the staff cash accountability report; staff cannot edit or delete their own shifts.

### Commerce

- Products created in Commerce appear in POS and Inventory; variants and SKUs are shared.
- Reservations and releases never create duplicate or negative movements; payment status is separate from fulfilment status.
- Advanced warehouse/lot/serial controls appear only when Inventory is active.
- Returns and refunds link to the original order and payment and do not conflict with POS records.

### CRM

- POS and Commerce customers and POS suppliers appear in one directory; updates reflect in other apps.
- Duplicate detection/merge preserves history; dues, payables, store credit and loyalty are distinguished.
- Lightweight contact features work in POS without CRM access.

### UX

- Each app has a focused home and 7-10 sidebar items; advanced features are hidden when off.
- A basic user completes common tasks without ERP knowledge; frequent tasks take ≤ 3 clicks.
- The product is understandable with only one app activated.

---

## 20. AI coding-agent instructions and testing rules

### Procedure

1. Read Section 00 first, then the sections for the relevant app and workflow.
2. Identify which app **owns** the user-facing workflow (Section 02).
3. Identify the shared records the workflow reads or changes; reuse them, never duplicate.
4. Respect basic (in-app) vs advanced (dedicated app) boundaries and the entitlement/permission/toggle checks.
5. Keep each app's experience independent and its navigation short (Section 03). Before adding a sidebar item, prefer a tab, setting or quick action.
6. Before adding an advanced field or workflow, confirm it is optional, has a safe default, and is hidden when disabled (Section 14).
7. Implement **complete workflows** end to end (Section 11), including effects in other apps and balances (Section 10).
8. Preserve and extend existing functionality; do not rebuild what works.
9. Explain any proposed change that conflicts with this document before implementing it. When ambiguous, choose the simpler option, state the assumption, and ask.
10. Do not introduce new modules, abstractions or technology unless requested.
11. Answer these before designing any feature:
    1. Which app owns the main experience? 2. What is the simplest user journey? 3. Basic capability or advanced? 4. Which shared records are used or updated? 5. Does it create any duplicate product, variant, contact, stock or balance? 6. What happens in the other apps? 7. Can a user who does not need it avoid seeing it? 8. What permissions, audit history and reversal behaviour are required? 9. Can a user understand it without ERP expertise? 10. What is the smallest useful, complete version?
12. Do not mark a feature done until it meets Section 19 for every relevant app.

### Testing requirements

- **Unit tests** for stock quantity maths, removal strategy selection (FIFO/LIFO/FEFO), cost-layer consumption, payment allocation, return quantity limits, loyalty earn/reverse, session expected-cash maths.
- **Integration tests** for each Flow in Section 11, including cross-app effects (POS sale → Commerce availability, Inventory activation keeps data).
- **Regression tests** that existing simple products, existing stock and existing sales survive variant, tracking and Inventory activation.
- **Ledger reconciliation tests:** derived balances equal the sum of entries; no double-posting on retry.
- **Permission and entitlement tests:** each action fails correctly without permission, without app entitlement, and with the toggle off; hidden features are not rendered.
- **Downgrade/deactivation tests:** records preserved, no silent stock loss, selling continues.
- **Negative and edge tests:** over-returns, expired stock, duplicate serials, negative stock, concurrent sales of the last unit, partial payments, split refunds, in-transit stock.
- **UX checks:** sidebar item count, three-click rule for frequent tasks, no greyed-out advanced features.
- **Hardware/device checks** (scanner, scale, printer) are deployment tests with manual fallback.

* **IRD mode tests:** bill and credit note payloads match the CBMS fields; sequential BS numbering with no gaps across restarts and concurrent registers; sync retry after an outage; duplicate-response handling; no edit or delete of issued bills; a credit note without a reference bill is rejected; registers and exports reconcile with transactions.

---

## 21. Glossary and terminology

| Term | Meaning |
| --- | --- |
| **Organization** | The business context shared by all apps |
| **Entitlement** | What an organization's subscription/plan allows |
| **Product** | The shared canonical item; may have variants |
| **Variant** | A specific option combination (e.g. Black / M) with its own SKU, barcode, price, stock |
| **SKU** | Stock keeping unit; internal item code |
| **Bundle / kit** | A set of products sold together |
| **Batch / lot** | Units received together with a lot number and optional expiry |
| **Serial number** | Unique identifier for one unit |
| **Expiry date** | Date after which a batch should not be sold |
| **FIFO / LIFO / FEFO** | First In First Out / Last In First Out / First Expired First Out |
| **Removal strategy** | Rule choosing which physical units leave stock |
| **Cost-flow / valuation policy** | Rule computing cost of goods sold and stock value (distinct from removal strategy) |
| **Cost layer** | Quantity and unit cost created at receipt; used for costing |
| **Valuation** | Monetary value of stock from cost layers |
| **Warehouse / location** | A stock-holding place and optional bins |
| **Transfer order** | Document moving stock between warehouses |
| **In transit** | Left one warehouse, not yet received at the other |
| **On hand / reserved / available / incoming** | Physical / promised to open orders / free to sell / expected |
| **Credit note** | Document recording value returned for a returned/adjusted sale (not itself a cash refund) |
| **Debit note** | Document recording value returned to a supplier |
| **Refund** | Money or store credit given back to a customer |
| **Store credit** | Balance held for a customer to spend later |
| **Loyalty points** | Reward points earned and redeemed |
| **Customer due / receivable** | Money a customer owes the business |
| **Supplier payable** | Money the business owes a supplier |
| **Register session** | A cashier's shift from opening float to closing count |
| **Opening float** | Cash in the drawer at session start |
| **Cash-in / cash-out** | Non-sale cash added to or removed from the drawer |
| **Discrepancy** | Difference between expected and counted cash |
| **Split payment** | Paying one sale with several methods |
| **Toggle** | Setting that switches an advanced feature on or off |
| **Ledger** | Append-only record of entries from which a balance is derived |
| **Customer 360** | Consolidated view of a customer across apps |

---

## Revision notes

- Merged both source documents and the improvement notes into the 00–21 structure; no requirements dropped, duplicates consolidated.
- **Resolved contradiction:** the earlier "no variants" baseline is replaced by variant support (Section 04). Existing standalone products remain valid.
- Added: per-app pricing and subscriptions, entitlement rules, downgrade behaviour (Section 12); explicit financial event table (Section 10); data integrity (Section 15); realistic MVP / Phase 2 / Phase 3 / Future roadmap (Section 17); testing rules (Section 20); "AI must never" and precedence rules (Section 00); end-to-end workflow chain (Section 11).
- Kept from Document 2: physical removal vs cost-flow distinction, LIFO caution, duplicate contact detection and merge, order lifecycle with separate payment status, credit note ≠ refund, deactivation behaviour, marketing consent, ten design questions, business scenarios.

* **Update:** POS returns are now Sales Return, Purchase Return and Credit Note (a debit note for purchase returns); the combined return/exchange flow is removed, and a replacement item is a separate sale. Added Nepal IRD-verified billing and CBMS compliance mode (06.7), Flows L and M, and matching acceptance and test criteria.
