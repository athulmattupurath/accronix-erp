/**
 * Central Drizzle schema registry.
 *
 * Each domain gets its own schema module so the codebase stays easier to
 * navigate as accounting, inventory, sales, and reporting tables grow.
 */
export * from './auth.js';
export * from './day-book.js';
export * from './roles.js';
export * from './customers.js';
export * from './suppliers.js';
export * from './products.js';
export * from './product-categories.js';
export * from './expenses.js';
export * from './incomes.js';
export * from './expense-particulars.js';
export * from './income-particulars.js';
