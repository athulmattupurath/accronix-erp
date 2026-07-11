CREATE TABLE `product_categories` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`name` text(160) NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `product_categories_company_id_idx` ON `product_categories` (`company_id`);--> statement-breakpoint
CREATE INDEX `product_categories_name_idx` ON `product_categories` (`name`);