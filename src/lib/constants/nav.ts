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
  Settings,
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

/**
 * Commerce sidebar — Vision §03: Home · Orders · Products · Customers · Storefront · Settings.
 * Sub-pages (categories, brands, inventory, discounts, delivery, returns, reviews, chat)
 * are accessible via their existing routes but grouped under these 6 primary items.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: null,
    items: [{ label: "Home", href: ROUTES.dashboard, icon: LayoutDashboard }],
  },
  {
    label: null,
    items: [
      { label: "Orders", href: ROUTES.orders, icon: ReceiptText, permission: "orders:view" },
    ],
  },
  {
    label: null,
    items: [
      { label: "Products", href: ROUTES.products, icon: Package, permission: "products:view" },
    ],
  },
  {
    label: null,
    items: [
      { label: "Customers", href: ROUTES.customers, icon: Users, permission: "customers:view" },
    ],
  },
  {
    label: null,
    items: [
      { label: "Storefront", href: ROUTES.themes, icon: Store, permission: "themes:view" },
    ],
  },
  {
    label: null,
    items: [
      { label: "Settings", href: ROUTES.settings, icon: Settings },
    ],
  },
];

/**
 * Full nav items for route matching — includes secondary pages under primary categories.
 * These don't appear in the sidebar but are matched for breadcrumbs and active state.
 */
const SECONDARY_ITEMS: NavItem[] = [
  { label: "Categories", href: ROUTES.categories, icon: Shapes, permission: "categories:view" },
  { label: "Brands", href: ROUTES.brands, icon: Tag, permission: "brands:view" },
  { label: "Inventory", href: ROUTES.inventory, icon: Boxes, permission: "inventory:view" },
  { label: "Media", href: ROUTES.media, icon: Images, permission: "media:view" },
  { label: "Returns", href: ROUTES.returns, icon: RotateCcw, permission: "orders:view" },
  { label: "Payments", href: ROUTES.payments, icon: CreditCard, permission: "payments:view" },
  { label: "Discounts", href: ROUTES.discounts, icon: TicketPercent, permission: "discounts:view" },
  { label: "Delivery rates", href: ROUTES.deliveryRates, icon: Truck, permission: "delivery:view" },
  { label: "Chat", href: ROUTES.chat, icon: MessagesSquare, permission: "chat:view" },
  { label: "Reviews", href: ROUTES.reviews, icon: MessageSquareQuote, permission: "reviews:view" },
  { label: "Theme store", href: ROUTES.themeStore, icon: Store, permission: "themes:view" },
  { label: "Payment settings", href: ROUTES.paymentSettings, icon: CreditCard, permission: "payments:manage" },
  { label: "Store address", href: ROUTES.storeAddress, icon: Globe, permission: "settings:view" },
  { label: "API keys", href: ROUTES.apiKeys, icon: KeyRound, permission: "api_keys:manage" },
  { label: "Demo data", href: ROUTES.demoData, icon: Database, permission: "owner" },
  { label: "Staff", href: ROUTES.staff, icon: UserCog, permission: "staff:view" },
  { label: "Roles", href: ROUTES.roles, icon: ShieldCheck, permission: "staff:view" },
  { label: "Audit log", href: ROUTES.auditLog, icon: History, permission: "staff:manage" },
  { label: "Subscription", href: ROUTES.subscription, icon: Crown },
  { label: "Feature toggles", href: ROUTES.featureToggles, icon: Settings, permission: "feature_toggles:view" },
  { label: "Your account", href: ROUTES.account, icon: UserRound },
  { label: "Open POS", href: ROUTES.posRegister, icon: ShoppingCart, permission: "pos:view" },
];

export const NAV_ITEMS: NavItem[] = [...NAV_GROUPS.flatMap((group) => group.items), ...SECONDARY_ITEMS];

/** The nav item that owns a pathname (e.g. /products/12/edit → Products). The most specific match wins. */
export function navItemForPath(pathname: string): NavItem | undefined {
  return NAV_ITEMS.filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)).sort((a, b) => b.href.length - a.href.length)[0];
}
