import type { RoleName } from "@prisma/client";

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",
  PRODUCTS_READ: "products.read",
  PRODUCTS_WRITE: "products.write",
  PRODUCTS_DELETE: "products.delete",
  CATEGORIES_WRITE: "categories.write",
  ORDERS_READ: "orders.read",
  ORDERS_WRITE: "orders.write",
  CUSTOMERS_READ: "customers.read",
  SUPPLIERS_READ: "suppliers.read",
  SUPPLIERS_WRITE: "suppliers.write",
  INVENTORY_READ: "inventory.read",
  INVENTORY_WRITE: "inventory.write",
  COUPONS_WRITE: "coupons.write",
  BANNERS_WRITE: "banners.write",
  ANALYTICS_VIEW: "analytics.view",
  FINANCE_VIEW: "finance.view",
  FINANCE_WRITE: "finance.write",
  SETTINGS_WRITE: "settings.write",
  USERS_MANAGE: "users.manage",
  ACTIVITY_READ: "activity.read",
  NOTIFICATIONS_MANAGE: "notifications.manage",
  REVIEWS_MANAGE: "reviews.manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const PERMISSION_LABELS: Record<string, { label: string; group: string }> = {
  [PERMISSIONS.DASHBOARD_VIEW]: { label: "Voir le tableau de bord", group: "dashboard" },
  [PERMISSIONS.PRODUCTS_READ]: { label: "Consulter les produits", group: "catalog" },
  [PERMISSIONS.PRODUCTS_WRITE]: { label: "Créer et modifier les produits", group: "catalog" },
  [PERMISSIONS.PRODUCTS_DELETE]: { label: "Supprimer les produits", group: "catalog" },
  [PERMISSIONS.CATEGORIES_WRITE]: { label: "Gérer les catégories", group: "catalog" },
  [PERMISSIONS.ORDERS_READ]: { label: "Consulter les commandes", group: "orders" },
  [PERMISSIONS.ORDERS_WRITE]: { label: "Gérer les commandes", group: "orders" },
  [PERMISSIONS.CUSTOMERS_READ]: { label: "Consulter les clients", group: "customers" },
  [PERMISSIONS.SUPPLIERS_READ]: { label: "Consulter les fournisseurs", group: "suppliers" },
  [PERMISSIONS.SUPPLIERS_WRITE]: { label: "Gérer les fournisseurs", group: "suppliers" },
  [PERMISSIONS.INVENTORY_READ]: { label: "Consulter l'inventaire", group: "inventory" },
  [PERMISSIONS.INVENTORY_WRITE]: { label: "Mettre à jour l'inventaire", group: "inventory" },
  [PERMISSIONS.COUPONS_WRITE]: { label: "Gérer les codes promo", group: "marketing" },
  [PERMISSIONS.BANNERS_WRITE]: { label: "Gérer les bannières", group: "marketing" },
  [PERMISSIONS.ANALYTICS_VIEW]: { label: "Voir les analyses", group: "analytics" },
  [PERMISSIONS.FINANCE_VIEW]: { label: "Voir les finances", group: "finance" },
  [PERMISSIONS.FINANCE_WRITE]: { label: "Gérer les dépenses", group: "finance" },
  [PERMISSIONS.SETTINGS_WRITE]: { label: "Modifier les paramètres", group: "settings" },
  [PERMISSIONS.USERS_MANAGE]: { label: "Gérer les utilisateurs", group: "settings" },
  [PERMISSIONS.ACTIVITY_READ]: { label: "Consulter le journal d'activité", group: "settings" },
  [PERMISSIONS.NOTIFICATIONS_MANAGE]: { label: "Gérer les notifications", group: "settings" },
  [PERMISSIONS.REVIEWS_MANAGE]: { label: "Modérer les avis", group: "catalog" },
};

const STAFF_PERMISSIONS: Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.PRODUCTS_READ,
  PERMISSIONS.ORDERS_READ,
  PERMISSIONS.ORDERS_WRITE,
  PERMISSIONS.CUSTOMERS_READ,
  PERMISSIONS.SUPPLIERS_READ,
  PERMISSIONS.INVENTORY_READ,
  PERMISSIONS.INVENTORY_WRITE,
  PERMISSIONS.NOTIFICATIONS_MANAGE,
];

const ADMIN_PERMISSIONS: Permission[] = [
  ...Object.values(PERMISSIONS).filter((p) => p !== PERMISSIONS.USERS_MANAGE),
];

export const ROLE_PERMISSIONS: Record<RoleName, Permission[]> = {
  SUPER_ADMIN: Object.values(PERMISSIONS),
  ADMIN: ADMIN_PERMISSIONS,
  STAFF: STAFF_PERMISSIONS,
};

export function can(role: RoleName | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  const list = ROLE_PERMISSIONS[role] ?? [];
  return list.includes(permission);
}

export function canAny(role: RoleName | null | undefined, permissions: Permission[]): boolean {
  return permissions.some((permission) => can(role, permission));
}

export const ADMIN_NAV_PERMISSIONS: { key: string; href: string; permission: Permission }[] = [
  { key: "admin.dashboard", href: "/admin/dashboard", permission: PERMISSIONS.DASHBOARD_VIEW },
  { key: "admin.products", href: "/admin/products", permission: PERMISSIONS.PRODUCTS_READ },
  { key: "admin.categories", href: "/admin/categories", permission: PERMISSIONS.CATEGORIES_WRITE },
  { key: "admin.orders", href: "/admin/orders", permission: PERMISSIONS.ORDERS_READ },
  { key: "admin.customers", href: "/admin/customers", permission: PERMISSIONS.CUSTOMERS_READ },
  { key: "admin.suppliers", href: "/admin/suppliers", permission: PERMISSIONS.SUPPLIERS_READ },
  { key: "admin.inventory", href: "/admin/inventory", permission: PERMISSIONS.INVENTORY_READ },
  { key: "admin.coupons", href: "/admin/coupons", permission: PERMISSIONS.COUPONS_WRITE },
  { key: "admin.banners", href: "/admin/banners", permission: PERMISSIONS.BANNERS_WRITE },
  { key: "admin.analytics", href: "/admin/analytics", permission: PERMISSIONS.ANALYTICS_VIEW },
  { key: "admin.finance", href: "/admin/finance", permission: PERMISSIONS.FINANCE_VIEW },
  { key: "admin.settings", href: "/admin/settings", permission: PERMISSIONS.SETTINGS_WRITE },
  { key: "admin.notifications", href: "/admin/notifications", permission: PERMISSIONS.NOTIFICATIONS_MANAGE },
  { key: "admin.users", href: "/admin/users", permission: PERMISSIONS.USERS_MANAGE },
  { key: "admin.activityLogs", href: "/admin/activity-logs", permission: PERMISSIONS.ACTIVITY_READ },
];
