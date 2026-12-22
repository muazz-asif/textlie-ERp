import {
  BarChart3,
  Boxes,
  ClipboardCheck,
  Factory,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Reports", href: "/reports", icon: BarChart3, permission: "reports.view" },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "Chart of Accounts", href: "/finance/accounts", icon: Wallet, permission: "finance.view" },
      { title: "Journal Entries", href: "/finance/journals", icon: Wallet, permission: "finance.view" },
      { title: "Receipts & Payments", href: "/finance/vouchers", icon: Wallet, permission: "finance.view" },
      { title: "Statements", href: "/finance/statements", icon: BarChart3, permission: "finance.view" },
    ],
  },
  {
    label: "Procurement",
    items: [
      { title: "Suppliers", href: "/procurement/suppliers", icon: Truck, permission: "procurement.view" },
      { title: "Purchase Orders", href: "/procurement/purchase-orders", icon: ShoppingCart, permission: "procurement.view" },
      { title: "Goods Receipts", href: "/procurement/goods-receipts", icon: Package, permission: "procurement.view" },
    ],
  },
  {
    label: "Inventory",
    items: [
      { title: "Items", href: "/inventory/items", icon: Boxes, permission: "inventory.view" },
      { title: "Warehouses", href: "/inventory/warehouses", icon: Package, permission: "inventory.view" },
      { title: "Stock", href: "/inventory/stock", icon: Boxes, permission: "inventory.view" },
    ],
  },
  {
    label: "Sales",
    items: [
      { title: "Customers", href: "/sales/customers", icon: Truck, permission: "sales.view" },
      { title: "Sales Orders", href: "/sales/orders", icon: ShoppingCart, permission: "sales.view" },
      { title: "Invoices", href: "/sales/invoices", icon: Wallet, permission: "sales.view" },
    ],
  },
  {
    label: "Production",
    items: [
      { title: "BOM", href: "/production/bom", icon: Factory, permission: "production.view" },
      { title: "Work Orders", href: "/production/orders", icon: Factory, permission: "production.view" },
      { title: "Quality", href: "/quality/inspections", icon: ClipboardCheck, permission: "quality.view" },
    ],
  },
  {
    label: "Settings",
    items: [
      { title: "Company", href: "/settings/company", icon: Settings, permission: "settings.view" },
      { title: "Users & Roles", href: "/settings/users", icon: Settings, permission: "users.view" },
      { title: "Audit Trail", href: "/settings/audit", icon: ClipboardCheck, permission: "audit.view" },
    ],
  },
];
