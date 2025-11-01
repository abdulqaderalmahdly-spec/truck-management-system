CREATE TABLE `auditLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`actionTime` datetime NOT NULL DEFAULT '2025-11-01 14:17:58.620',
	`action` varchar(50) NOT NULL,
	`modelName` varchar(100) NOT NULL,
	`objectId` int,
	`changeDetails` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLog_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `driverLedger` (
	`id` int AUTO_INCREMENT NOT NULL,
	`driverId` int NOT NULL,
	`date` datetime NOT NULL DEFAULT '2025-11-01 14:17:58.619',
	`transactionType` enum('debit','credit') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`description` text,
	`shipmentId` int,
	`balanceAfter` decimal(10,2) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `driverLedger_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `drivers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`phoneNumber` varchar(20) NOT NULL,
	`status` enum('available','on_trip','on_leave') NOT NULL DEFAULT 'available',
	`linkedTruckId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `drivers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `maintenanceAlerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`truckId` int NOT NULL,
	`alertType` varchar(100) NOT NULL,
	`dueDate` datetime NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `maintenanceAlerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `maintenanceRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`truckId` int NOT NULL,
	`maintenanceType` varchar(100) NOT NULL,
	`date` datetime NOT NULL,
	`cost` decimal(10,2) NOT NULL,
	`workshop` varchar(150) NOT NULL,
	`downtimeDays` int NOT NULL DEFAULT 0,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `maintenanceRecords_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shipments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentNumber` varchar(50) NOT NULL,
	`originCity` varchar(100) NOT NULL,
	`destinationCity` varchar(100) NOT NULL,
	`truckId` int NOT NULL,
	`driverId` int NOT NULL,
	`loadDate` datetime NOT NULL,
	`arrivalDate` datetime,
	`status` enum('in_progress','arrived','canceled') NOT NULL DEFAULT 'in_progress',
	`transportCost` decimal(10,2) NOT NULL,
	`revenue` decimal(10,2) NOT NULL,
	`netProfit` decimal(10,2) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shipments_id` PRIMARY KEY(`id`),
	CONSTRAINT `shipments_shipmentNumber_unique` UNIQUE(`shipmentNumber`)
);
--> statement-breakpoint
CREATE TABLE `trucks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`licensePlate` varchar(50) NOT NULL,
	`truckType` varchar(100) NOT NULL,
	`status` enum('active','maintenance','stopped') NOT NULL DEFAULT 'active',
	`purchaseDate` datetime,
	`currentDriverId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trucks_id` PRIMARY KEY(`id`),
	CONSTRAINT `trucks_licensePlate_unique` UNIQUE(`licensePlate`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','employee','monitor') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `isActive` boolean DEFAULT true NOT NULL;