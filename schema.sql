-- Sweet Corner Database Schema (MySQL)
-- Run this in phpMyAdmin or via mysql CLI to set up the database/tracking table.

CREATE DATABASE IF NOT EXISTS `sweetcorner` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `sweetcorner`;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(50) NOT NULL,
  `cake_type` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
