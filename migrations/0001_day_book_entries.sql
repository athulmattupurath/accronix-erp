CREATE TABLE `day_book_entries` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`company_id` text(36) NOT NULL,
	`created_by_user_id` text(36) NOT NULL,
	`entry_date` text NOT NULL,
	`reference_no` text(80),
	`voucher_type` text NOT NULL,
	`account_head` text(160) NOT NULL,
	`payment_mode` text NOT NULL,
	`amount` text(32) NOT NULL,
	`description` text(255) NOT NULL,
	`notes` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `day_book_entries_company_id_idx` ON `day_book_entries` (`company_id`);--> statement-breakpoint
CREATE INDEX `day_book_entries_created_by_user_id_idx` ON `day_book_entries` (`created_by_user_id`);--> statement-breakpoint
CREATE INDEX `day_book_entries_entry_date_idx` ON `day_book_entries` (`entry_date`);--> statement-breakpoint
CREATE INDEX `day_book_entries_voucher_type_idx` ON `day_book_entries` (`voucher_type`);
