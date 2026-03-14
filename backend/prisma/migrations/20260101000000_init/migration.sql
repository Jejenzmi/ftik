-- ============================================================
-- FTIK UNISMU — Initial Database Migration
-- Generated: 2026-01-01
-- ============================================================

-- Users
CREATE TABLE `users` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `username`   VARCHAR(50) NOT NULL,
  `email`      VARCHAR(150) NOT NULL,
  `password`   VARCHAR(255) NOT NULL,
  `full_name`  VARCHAR(150) NOT NULL,
  `role`       ENUM('SUPERADMIN','ADMIN','EDITOR') NOT NULL DEFAULT 'EDITOR',
  `is_active`  BOOLEAN NOT NULL DEFAULT TRUE,
  `last_login` DATETIME(3),
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `users_username_key` (`username`),
  UNIQUE INDEX `users_email_key` (`email`),
  INDEX `users_role_idx` (`role`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Refresh Tokens
CREATE TABLE `refresh_tokens` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `user_id`    INT NOT NULL,
  `token`      VARCHAR(500) NOT NULL,
  `expires_at` DATETIME(3) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE INDEX `refresh_tokens_token_key` (`token`),
  INDEX `refresh_tokens_user_id_idx` (`user_id`),
  CONSTRAINT `refresh_tokens_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Study Programs
CREATE TABLE `study_programs` (
  `id`              INT NOT NULL AUTO_INCREMENT,
  `name`            VARCHAR(150) NOT NULL,
  `name_en`         VARCHAR(150),
  `slug`            VARCHAR(100) NOT NULL,
  `level`           VARCHAR(10) NOT NULL DEFAULT 'S1',
  `accreditation`   VARCHAR(5),
  `description`     TEXT,
  `description_en`  TEXT,
  `vision`          TEXT,
  `mission`         TEXT,
  `head_name`       VARCHAR(150),
  `head_title`      VARCHAR(150),
  `head_photo`      VARCHAR(500),
  `established_year` INT,
  `student_count`   INT,
  `graduate_count`  INT,
  `created_at`      DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`      DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `study_programs_slug_key` (`slug`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- News
CREATE TABLE `news` (
  `id`           INT NOT NULL AUTO_INCREMENT,
  `title`        VARCHAR(300) NOT NULL,
  `title_en`     VARCHAR(300),
  `slug`         VARCHAR(350) NOT NULL,
  `excerpt`      TEXT,
  `excerpt_en`   TEXT,
  `content`      LONGTEXT NOT NULL,
  `content_en`   LONGTEXT,
  `thumbnail`    VARCHAR(500),
  `category`     VARCHAR(80),
  `tags`         VARCHAR(500),
  `status`       ENUM('DRAFT','PUBLISH','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `is_featured`  BOOLEAN NOT NULL DEFAULT FALSE,
  `view_count`   INT NOT NULL DEFAULT 0,
  `author_id`    INT NOT NULL,
  `published_at` DATETIME(3),
  `created_at`   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`   DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `news_slug_key` (`slug`),
  INDEX `news_status_idx` (`status`),
  INDEX `news_category_idx` (`category`),
  INDEX `news_author_id_idx` (`author_id`),
  CONSTRAINT `news_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Announcements
CREATE TABLE `announcements` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(300) NOT NULL,
  `title_en`    VARCHAR(300),
  `content`     LONGTEXT NOT NULL,
  `content_en`  LONGTEXT,
  `priority`    ENUM('LOW','NORMAL','HIGH','URGENT') NOT NULL DEFAULT 'NORMAL',
  `status`      ENUM('DRAFT','ACTIVE','INACTIVE') NOT NULL DEFAULT 'DRAFT',
  `attachment`  VARCHAR(500),
  `start_date`  DATETIME(3),
  `end_date`    DATETIME(3),
  `view_count`  INT NOT NULL DEFAULT 0,
  `author_id`   INT NOT NULL,
  `created_at`  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`  DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `announcements_status_idx` (`status`),
  INDEX `announcements_author_id_idx` (`author_id`),
  CONSTRAINT `announcements_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Media
CREATE TABLE `media` (
  `id`           INT NOT NULL AUTO_INCREMENT,
  `filename`     VARCHAR(255) NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `url`          VARCHAR(500) NOT NULL,
  `mime_type`    VARCHAR(100) NOT NULL,
  `size`         INT NOT NULL,
  `type`         ENUM('IMAGE','DOCUMENT','VIDEO','OTHER') NOT NULL DEFAULT 'OTHER',
  `title`        VARCHAR(200),
  `description`  TEXT,
  `alt_text`     VARCHAR(200),
  `uploaded_by`  INT NOT NULL,
  `created_at`   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`   DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `media_type_idx` (`type`),
  INDEX `media_uploaded_by_idx` (`uploaded_by`),
  CONSTRAINT `media_uploaded_by_fkey` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Menus
CREATE TABLE `menus` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `label`      VARCHAR(100) NOT NULL,
  `label_en`   VARCHAR(100),
  `url`        VARCHAR(500) NOT NULL,
  `icon`       VARCHAR(50),
  `parent_id`  INT,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_visible` BOOLEAN NOT NULL DEFAULT TRUE,
  `target`     VARCHAR(20) NOT NULL DEFAULT '_self',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `menus_parent_id_idx` (`parent_id`),
  CONSTRAINT `menus_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `menus` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- External Links
CREATE TABLE `external_links` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(200) NOT NULL,
  `url`         VARCHAR(500) NOT NULL,
  `description` TEXT,
  `icon`        VARCHAR(100),
  `category`    VARCHAR(80),
  `sort_order`  INT NOT NULL DEFAULT 0,
  `is_active`   BOOLEAN NOT NULL DEFAULT TRUE,
  `click_count` INT NOT NULL DEFAULT 0,
  `created_at`  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`  DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `external_links_category_idx` (`category`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Settings
CREATE TABLE `settings` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `key`        VARCHAR(100) NOT NULL,
  `value`      LONGTEXT NOT NULL,
  `group`      VARCHAR(50) NOT NULL,
  `label`      VARCHAR(150) NOT NULL,
  `type`       VARCHAR(30) NOT NULL DEFAULT 'text',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `settings_key_key` (`key`),
  INDEX `settings_group_idx` (`group`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Gallery
CREATE TABLE `gallery` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(200) NOT NULL,
  `title_en`    VARCHAR(200),
  `description` TEXT,
  `image_url`   VARCHAR(500) NOT NULL,
  `category`    VARCHAR(80),
  `sort_order`  INT NOT NULL DEFAULT 0,
  `is_visible`  BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at`  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`  DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `gallery_category_idx` (`category`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Activity Logs
CREATE TABLE `activity_logs` (
  `id`          INT NOT NULL AUTO_INCREMENT,
  `user_id`     INT,
  `action`      VARCHAR(100) NOT NULL,
  `entity`      VARCHAR(80) NOT NULL,
  `entity_id`   INT,
  `description` TEXT,
  `ip_address`  VARCHAR(45),
  `created_at`  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `activity_logs_user_id_idx` (`user_id`),
  INDEX `activity_logs_entity_idx` (`entity`),
  CONSTRAINT `activity_logs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Page Views
CREATE TABLE `page_views` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `path`       VARCHAR(500) NOT NULL,
  `view_count` INT NOT NULL DEFAULT 0,
  `date`       DATE NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `page_views_path_date_key` (`path`(255), `date`),
  INDEX `page_views_date_idx` (`date`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
