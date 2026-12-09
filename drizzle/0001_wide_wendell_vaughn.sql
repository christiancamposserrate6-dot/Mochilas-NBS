CREATE TABLE `storeData` (
	`id` int NOT NULL,
	`payload` mediumtext NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `storeData_id` PRIMARY KEY(`id`)
);
