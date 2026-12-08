-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 08, 2026 at 03:30 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `chat_backend`
--

-- --------------------------------------------------------

--
-- Table structure for table `chats`
--

CREATE TABLE `chats` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `chat_type` enum('private','group') DEFAULT 'private',
  `group_name` varchar(150) DEFAULT NULL,
  `created_by` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `participant_one_id` bigint(20) UNSIGNED DEFAULT NULL,
  `participant_two_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `chats`
--

INSERT INTO `chats` (`id`, `chat_type`, `group_name`, `created_by`, `created_at`, `updated_at`, `participant_one_id`, `participant_two_id`) VALUES
(15, 'private', NULL, NULL, '2026-12-08 14:01:05', '2026-12-08 14:01:05', 1, 2),
(16, 'private', NULL, NULL, '2026-12-08 14:20:49', '2026-12-08 14:20:49', 4, 5),
(17, 'group', 'Development Team', 1, '2026-12-08 14:21:12', '2026-12-08 14:21:12', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `chat_members`
--

CREATE TABLE `chat_members` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `chat_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `role` enum('admin','member') NOT NULL DEFAULT 'member'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `chat_members`
--

INSERT INTO `chat_members` (`id`, `chat_id`, `user_id`, `joined_at`, `role`) VALUES
(5, 15, 1, '2026-12-08 14:01:05', 'member'),
(6, 15, 2, '2026-12-08 14:01:05', 'member'),
(7, 16, 4, '2026-12-08 14:20:49', 'member'),
(8, 16, 5, '2026-12-08 14:20:49', 'member'),
(9, 17, 1, '2026-12-08 14:21:12', 'admin'),
(10, 17, 2, '2026-12-08 14:21:12', 'member');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `created_at`, `updated_at`) VALUES
(1, 'Aarav Sharma', 'aarav@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(2, 'Priya Verma', 'priya@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(3, 'Rahul Patel', 'rahul@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(4, 'Sneha Gupta', 'sneha@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(5, 'Rohan Mehta', 'rohan@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(6, 'Ananya Singh', 'ananya@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(7, 'Vikram Joshi', 'vikram@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(8, 'Neha Jain', 'neha@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(9, 'Karan Shah', 'karan@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(10, 'Pooja Yadav', 'pooja@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(11, 'Amit Kumar', 'amit@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(12, 'Kavya Rao', 'kavya@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(13, 'Arjun Malhotra', 'arjun@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(14, 'Isha Kapoor', 'isha@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51'),
(15, 'Manish Soni', 'manish@example.com', '2026-12-08 13:52:51', '2026-12-08 13:52:51');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `chats`
--
ALTER TABLE `chats`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_private_chat` (`participant_one_id`,`participant_two_id`),
  ADD KEY `participant_two_id` (`participant_two_id`);

--
-- Indexes for table `chat_members`
--
ALTER TABLE `chat_members`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_chat_user` (`chat_id`,`user_id`),
  ADD KEY `idx_user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `chats`
--
ALTER TABLE `chats`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `chat_members`
--
ALTER TABLE `chat_members`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `chats`
--
ALTER TABLE `chats`
  ADD CONSTRAINT `chats_ibfk_1` FOREIGN KEY (`participant_one_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `chats_ibfk_2` FOREIGN KEY (`participant_two_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `chat_members`
--
ALTER TABLE `chat_members`
  ADD CONSTRAINT `chat_members_ibfk_1` FOREIGN KEY (`chat_id`) REFERENCES `chats` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `chat_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
