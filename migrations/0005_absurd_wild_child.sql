CREATE TABLE `products` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`name` text(160) NOT NULL,
	`category` text(120),
	`barcode` text(64),
	`sku` text(64),
	`unit` text(32),
	`price` text(32),
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `products_company_id_idx` ON `products` (`company_id`);--> statement-breakpoint
CREATE INDEX `products_name_idx` ON `products` (`name`);