CREATE TABLE `requests` (
	`id` text PRIMARY KEY NOT NULL,
	`created` text NOT NULL,
	`name` text NOT NULL,
	`contact` text NOT NULL,
	`note` text NOT NULL,
	`manager` text,
	`quote` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`retry` integer DEFAULT 0 NOT NULL
);
