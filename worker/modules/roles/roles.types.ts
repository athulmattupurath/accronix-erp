export const MENU_KEYS = [
  'dashboard',
  'masters',
  'accounting',
  'general-payment',
  'sales',
  'purchase',
  'inventory',
  'reports',
  'settings',
] as const;

export type MenuKey = (typeof MENU_KEYS)[number];

export const SUBMENU_KEYS_BY_MENU: Record<MenuKey, string[]> = {
  dashboard: [],
  masters: [
    'masters.customers',
    'masters.suppliers',
    'masters.products',
    'masters.product-categories',
    'masters.users',
    'masters.expense-particulars',
    'masters.income-particulars',
  ],
  accounting: [
    'accounting.day-book',
    'accounting.chart-of-accounts',
    'accounting.create-voucher',
    'accounting.ledger',
  ],
  'general-payment': ['general-payment.expenses', 'general-payment.income'],
  sales: ['sales.new-quotation', 'sales.new-order', 'sales.invoices', 'sales.receipts'],
  purchase: ['purchase.new-purchase-order', 'purchase.purchase-bills', 'purchase.supplier-payments'],
  inventory: ['inventory.stock-overview', 'inventory.stock-transfer', 'inventory.stock-adjustment'],
  reports: ['reports.profit-loss', 'reports.sales-report', 'reports.purchase-report', 'reports.stock-report'],
  settings: ['settings.company', 'settings.users', 'settings.roles'],
};

export const SUBMENU_KEYS = Object.values(SUBMENU_KEYS_BY_MENU).flat();

export type SubmenuKey = (typeof SUBMENU_KEYS)[number];

export type PermissionKey = MenuKey | SubmenuKey;

export const ALL_PERMISSION_KEYS: PermissionKey[] = [...MENU_KEYS, ...SUBMENU_KEYS];

export type ConfigurableRole = 'admin' | 'manager' | 'staff';

export interface RolePermissionResponse {
  role: ConfigurableRole;
  allowedMenus: PermissionKey[];
}

export interface UpdateRolePermissionsPayload {
  allowedMenus: PermissionKey[];
}
