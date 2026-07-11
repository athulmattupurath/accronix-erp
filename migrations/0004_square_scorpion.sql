CREATE TABLE `customers` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`name` text(160) NOT NULL,
	`email` text(255),
	`phone` text(32),
	`gstin` text(32),
	`address` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `customers_company_id_idx` ON `customers` (`company_id`);--> statement-breakpoint
CREATE INDEX `customers_name_idx` ON `customers` (`name`);--> statement-breakpoint
CREATE TABLE `suppliers` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`name` text(160) NOT NULL,
	`email` text(255),
	`phone` text(32),
	`gstin` text(32),
	`address` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `suppliers_company_id_idx` ON `suppliers` (`company_id`);--> statement-breakpoint
CREATE INDEX `suppliers_name_idx` ON `suppliers` (`name`);--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`created_by_user_id` text(36) NOT NULL,
	`day_book_entry_id` text(36) NOT NULL,
	`particular_id` text(36) NOT NULL,
	`date` text NOT NULL,
	`particular` text(255) NOT NULL,
	`amount` text(32) NOT NULL,
	`notes` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`day_book_entry_id`) REFERENCES `day_book_entries`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`particular_id`) REFERENCES `expense_particulars`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `expenses_company_id_idx` ON `expenses` (`company_id`);--> statement-breakpoint
CREATE INDEX `expenses_date_idx` ON `expenses` (`date`);--> statement-breakpoint
CREATE INDEX `expenses_day_book_entry_id_idx` ON `expenses` (`day_book_entry_id`);--> statement-breakpoint
CREATE INDEX `expenses_particular_id_idx` ON `expenses` (`particular_id`);--> statement-breakpoint
CREATE TABLE `incomes` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`created_by_user_id` text(36) NOT NULL,
	`day_book_entry_id` text(36) NOT NULL,
	`particular_id` text(36) NOT NULL,
	`date` text NOT NULL,
	`particular` text(255) NOT NULL,
	`amount` text(32) NOT NULL,
	`notes` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`day_book_entry_id`) REFERENCES `day_book_entries`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`particular_id`) REFERENCES `income_particulars`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `incomes_company_id_idx` ON `incomes` (`company_id`);--> statement-breakpoint
CREATE INDEX `incomes_date_idx` ON `incomes` (`date`);--> statement-breakpoint
CREATE INDEX `incomes_day_book_entry_id_idx` ON `incomes` (`day_book_entry_id`);--> statement-breakpoint
CREATE INDEX `incomes_particular_id_idx` ON `incomes` (`particular_id`);--> statement-breakpoint
CREATE TABLE `expense_particulars` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`name` text(160) NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `expense_particulars_company_id_idx` ON `expense_particulars` (`company_id`);--> statement-breakpoint
CREATE INDEX `expense_particulars_name_idx` ON `expense_particulars` (`name`);--> statement-breakpoint
CREATE TABLE `income_particulars` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`name` text(160) NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `income_particulars_company_id_idx` ON `income_particulars` (`company_id`);--> statement-breakpoint
CREATE INDEX `income_particulars_name_idx` ON `income_particulars` (`name`);