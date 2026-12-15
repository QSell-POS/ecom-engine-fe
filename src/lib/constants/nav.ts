import {
  Boxes,
  Crown,
  Images,
  CreditCard,
  Database,
  Globe,
  History,
  ShieldCheck,
  ShoppingCart,
  UserCog,
  UserRound,
  KeyRound,
  LayoutDashboard,
  LayoutTemplate,
  MessagesSquare,
  MessageSquareQuote,
  Package,
  ReceiptText,
  RotateCcw,
  Shapes,
  Store,
  Tag,
  TicketPercent,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/lib/api/rbac/permissions";
import { ROUTES } from "./routes";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Hidden unless the admin holds this. `"owner"` = the store owner only. Omitted = everyone. */
  permission?: Permission | "owner";
};

export type NavGroup = {
  label: string | null;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: null,
    items: [{ label: "Dashboard", href: ROUTES.dashboard, icon: LayoutDashboard }],
  },
  {
    label: "Catalog",
    items: [
      { label: "Products", href: ROUTES.products, icon: Package, permission: "products:view" },
      { label: "Categories", href: ROUTES.categories, icon: Shapes, permission: "categories:view" },
      { label: "Brands", href: ROUTES.brands, icon: Tag, permission: "brands:view" },
      { label: "Inventory", href: ROUTES.inventory, icon: Boxes, permission: "inventory:view" },
      { label: "Media", href: ROUTES.media, icon: Images, permission: "media:view" },
    ],
  },
  {
    label: "Selling",
    items: [
      { label: "Orders", href: ROUTES.orders, icon: ReceiptText, permission: "orders:view" },
      { label: "Returns", href: ROUTES.returns, icon: RotateCcw, permission: "orders:view" },
      { label: "Customers", href: ROUTES.customers, icon: Users, permission: "customers:view" },
      { label: "Payments", href: ROUTES.payments, icon: CreditCard, permission: "payments:view" },
      { label: "Discounts", href: ROUTES.discounts, icon: TicketPercent, permission: "discounts:view" },
      { label: "Delivery rates", href: ROUTES.deliveryRates, icon: Truck, permission: "delivery:view" },
    ],
  },
  {
    label: "POS",
    items: [
      { label: "Open POS", href: ROUTES.posRegister, icon: ShoppingCart, permission: "pos:view" },
    ],
  },
  {
    label: "Engage",
    items: [
      { label: "Chat", href: ROUTES.chat, icon: MessagesSquare, permission: "chat:view" },
      { label: "Reviews", href: ROUTES.reviews, icon: MessageSquareQuote, permission: "reviews:view" },
    ],
  },
  {
    label: "Online store",
    items: [
      { label: "Themes", href: ROUTES.themes, icon: LayoutTemplate, permission: "themes:view" },
      { label: "Theme store", href: ROUTES.themeStore, icon: Store, permission: "themes:view" },
    ],
  },
  // Settings, split by what they configure. A group whose items the admin
  // can't see is hidden entirely by the sidebar.
  {
    label: "Store settings",
    items: [
      { label: "Payment settings", href: ROUTES.paymentSettings, icon: CreditCard, permission: "payments:manage" },
      { label: "Store address", href: ROUTES.storeAddress, icon: Globe, permission: "settings:view" },
      { label: "API keys", href: ROUTES.apiKeys, icon: KeyRound, permission: "api_keys:manage" },
      { label: "Demo data", href: ROUTES.demoData, icon: Database, permission: "owner" },
    ],
  },
  {
    label: "Team & access",
    items: [
      { label: "Staff", href: ROUTES.staff, icon: UserCog, permission: "staff:view" },
      { label: "Roles", href: ROUTES.roles, icon: ShieldCheck, permission: "staff:view" },
      { label: "Audit log", href: ROUTES.auditLog, icon: History, permission: "staff:manage" },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Subscription", href: ROUTES.subscription, icon: Crown },
      { label: "Your account", href: ROUTES.account, icon: UserRound },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

/** The nav item that owns a pathname (e.g. /products/12/edit → Products). The most specific match wins. */
export function navItemForPath(pathname: string): NavItem | undefined {
  return NAV_ITEMS.filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)).sort((a, b) => b.href.length - a.href.length)[0];
}
