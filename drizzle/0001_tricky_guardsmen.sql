CREATE TABLE `announcements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `announcements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bonusPlans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('attendance','profit_sharing','punctuality') NOT NULL,
	`amount` decimal(10,2) DEFAULT '0.00',
	`criteria` text,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bonusPlans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`industry` varchar(100) NOT NULL DEFAULT '餐飲業',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inventory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`quantity` decimal(10,2) DEFAULT '0.00',
	`unit` varchar(50) NOT NULL,
	`supplierId` int,
	`costPerUnit` decimal(10,2) DEFAULT '0.00',
	`lowStockThreshold` decimal(10,2) DEFAULT '10.00',
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`updatedBy` int,
	CONSTRAINT `inventory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payrolls` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`userId` int NOT NULL,
	`month` varchar(7) NOT NULL,
	`totalHours` decimal(10,2) DEFAULT '0.00',
	`baseSalary` decimal(10,2) DEFAULT '0.00',
	`mpfEmployer` decimal(10,2) DEFAULT '0.00',
	`mpfEmployee` decimal(10,2) DEFAULT '0.00',
	`bonus` decimal(10,2) DEFAULT '0.00',
	`totalPay` decimal(10,2) DEFAULT '0.00',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payrolls_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shifts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`userId` int NOT NULL,
	`date` varchar(10) NOT NULL,
	`startTime` varchar(5) NOT NULL,
	`endTime` varchar(5) NOT NULL,
	`type` enum('working','leave') NOT NULL DEFAULT 'working',
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'approved',
	`seriesId` varchar(100),
	`createdBy` enum('manual','ai','batch') NOT NULL DEFAULT 'manual',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `shifts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `suppliers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`contact` varchar(100),
	`phone` varchar(20),
	`email` varchar(320),
	`products` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `suppliers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('owner','manager','staff') NOT NULL DEFAULT 'staff';--> statement-breakpoint
ALTER TABLE `users` ADD `companyId` int;--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `employmentType` enum('full_time','part_time') DEFAULT 'part_time' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `hourlyRate` decimal(10,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `users` ADD `weeklyHourLimit` int DEFAULT 40;--> statement-breakpoint
ALTER TABLE `users` ADD `mpfNumber` varchar(50);--> statement-breakpoint
ALTER TABLE `users` ADD `colorIndex` int DEFAULT 0;