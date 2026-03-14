-- ============================================================
--  FTIK UNISMU — Complete MySQL Database Schema
--  Database : ftik_unismu
--  Engine   : InnoDB, utf8mb4
--  Version  : 1.0.0
-- ============================================================

-- Create & select database
CREATE DATABASE IF NOT EXISTS `ftik_unismu`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `ftik_unismu`;

SET FOREIGN_KEY_CHECKS = 0;

-- ── USERS ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `users` (
  `id`         INT          NOT NULL AUTO_INCREMENT,
  `username`   VARCHAR(50)  NOT NULL UNIQUE,
  `email`      VARCHAR(100) NOT NULL UNIQUE,
  `password`   VARCHAR(255) NOT NULL,
  `full_name`  VARCHAR(100) NOT NULL,
  `role`       ENUM('SUPERADMIN','ADMIN','EDITOR') NOT NULL DEFAULT 'ADMIN',
  `avatar`     VARCHAR(255) NULL,
  `is_active`  BOOLEAN      NOT NULL DEFAULT TRUE,
  `last_login` DATETIME     NULL,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_users_role` (`role`),
  INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── REFRESH TOKENS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `refresh_tokens` (
  `id`         INT          NOT NULL AUTO_INCREMENT,
  `token`      VARCHAR(512) NOT NULL UNIQUE,
  `user_id`    INT          NOT NULL,
  `expires_at` DATETIME     NOT NULL,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_rt_user_id` (`user_id`),
  CONSTRAINT `fk_rt_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── NEWS / BERITA ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `news` (
  `id`           INT          NOT NULL AUTO_INCREMENT,
  `title`        VARCHAR(300) NOT NULL,
  `title_en`     VARCHAR(300) NULL,
  `slug`         VARCHAR(350) NOT NULL UNIQUE,
  `excerpt`      TEXT         NULL,
  `excerpt_en`   TEXT         NULL,
  `content`      LONGTEXT     NOT NULL,
  `content_en`   LONGTEXT     NULL,
  `thumbnail`    VARCHAR(255) NULL,
  `category`     VARCHAR(80)  NOT NULL,
  `tags`         VARCHAR(500) NULL,
  `status`       ENUM('DRAFT','PUBLISH','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `featured`     BOOLEAN      NOT NULL DEFAULT FALSE,
  `view_count`   INT          NOT NULL DEFAULT 0,
  `author_id`    INT          NOT NULL,
  `published_at` DATETIME     NULL,
  `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_news_status`   (`status`),
  INDEX `idx_news_category` (`category`),
  INDEX `idx_news_slug`     (`slug`),
  INDEX `idx_news_featured` (`featured`),
  INDEX `idx_news_author`   (`author_id`),
  CONSTRAINT `fk_news_author` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ANNOUNCEMENTS / PENGUMUMAN ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `announcements` (
  `id`          INT          NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(300) NOT NULL,
  `title_en`    VARCHAR(300) NULL,
  `content`     TEXT         NOT NULL,
  `content_en`  TEXT         NULL,
  `category`    VARCHAR(80)  NOT NULL,
  `priority`    ENUM('HIGH','NORMAL','LOW') NOT NULL DEFAULT 'NORMAL',
  `status`      ENUM('ACTIVE','INACTIVE')  NOT NULL DEFAULT 'ACTIVE',
  `attachment`  VARCHAR(255) NULL,
  `start_date`  DATE         NULL,
  `end_date`    DATE         NULL,
  `author_id`   INT          NOT NULL,
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_ann_status`   (`status`),
  INDEX `idx_ann_priority` (`priority`),
  INDEX `idx_ann_category` (`category`),
  INDEX `idx_ann_author`   (`author_id`),
  CONSTRAINT `fk_ann_author` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── MEDIA LIBRARY ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `media` (
  `id`            INT          NOT NULL AUTO_INCREMENT,
  `filename`      VARCHAR(255) NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `mime_type`     VARCHAR(100) NOT NULL,
  `size`          BIGINT       NOT NULL,
  `path`          VARCHAR(500) NOT NULL,
  `url`           VARCHAR(500) NOT NULL,
  `type`          ENUM('IMAGE','VIDEO','DOCUMENT','OTHER') NOT NULL,
  `width`         INT          NULL,
  `height`        INT          NULL,
  `alt`           VARCHAR(255) NULL,
  `caption`       VARCHAR(500) NULL,
  `folder`        VARCHAR(100) NOT NULL DEFAULT 'general',
  `uploaded_by`   INT          NOT NULL,
  `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_media_type`   (`type`),
  INDEX `idx_media_folder` (`folder`),
  INDEX `idx_media_uploader` (`uploaded_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── MENUS ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `menus` (
  `id`         INT          NOT NULL AUTO_INCREMENT,
  `label`      VARCHAR(100) NOT NULL,
  `label_en`   VARCHAR(100) NULL,
  `href`       VARCHAR(500) NOT NULL,
  `icon`       VARCHAR(50)  NULL,
  `parent_id`  INT          NULL,
  `sort_order` INT          NOT NULL DEFAULT 0,
  `target`     VARCHAR(20)  NOT NULL DEFAULT '_self',
  `is_visible` BOOLEAN      NOT NULL DEFAULT TRUE,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_menu_parent` (`parent_id`),
  INDEX `idx_menu_order`  (`sort_order`),
  CONSTRAINT `fk_menu_parent` FOREIGN KEY (`parent_id`) REFERENCES `menus`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── EXTERNAL LINKS / HYPERLINK ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `external_links` (
  `id`          INT          NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(200) NOT NULL,
  `url`         VARCHAR(500) NOT NULL,
  `description` TEXT         NULL,
  `icon`        VARCHAR(50)  NULL,
  `category`    VARCHAR(80)  NOT NULL,
  `is_active`   BOOLEAN      NOT NULL DEFAULT TRUE,
  `sort_order`  INT          NOT NULL DEFAULT 0,
  `click_count` INT          NOT NULL DEFAULT 0,
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_links_category` (`category`),
  INDEX `idx_links_active`   (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── STUDY PROGRAMS / PROGRAM STUDI ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `study_programs` (
  `id`             INT          NOT NULL AUTO_INCREMENT,
  `name`           VARCHAR(150) NOT NULL,
  `name_en`        VARCHAR(150) NOT NULL,
  `slug`           VARCHAR(150) NOT NULL UNIQUE,
  `level`          VARCHAR(20)  NOT NULL DEFAULT 'S1',
  `accreditation`  VARCHAR(20)  NOT NULL DEFAULT 'B',
  `head_name`      VARCHAR(150) NULL,
  `description`    TEXT         NULL,
  `description_en` TEXT         NULL,
  `vision`         TEXT         NULL,
  `mission`        TEXT         NULL,
  `icon`           VARCHAR(50)  NULL,
  `color`          VARCHAR(20)  NULL,
  `student_count`  INT          NOT NULL DEFAULT 0,
  `is_active`      BOOLEAN      NOT NULL DEFAULT TRUE,
  `sort_order`     INT          NOT NULL DEFAULT 0,
  `created_at`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_prodi_slug`   (`slug`),
  INDEX `idx_prodi_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── SETTINGS / PENGATURAN ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `settings` (
  `id`         INT          NOT NULL AUTO_INCREMENT,
  `key`        VARCHAR(100) NOT NULL UNIQUE,
  `value`      LONGTEXT     NOT NULL,
  `group`      VARCHAR(50)  NOT NULL DEFAULT 'general',
  `label`      VARCHAR(150) NOT NULL,
  `type`       VARCHAR(30)  NOT NULL DEFAULT 'text',
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_settings_group` (`group`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── GALLERY ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `gallery` (
  `id`          INT          NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(200) NOT NULL,
  `title_en`    VARCHAR(200) NULL,
  `description` TEXT         NULL,
  `image_url`   VARCHAR(500) NOT NULL,
  `category`    VARCHAR(80)  NULL,
  `sort_order`  INT          NOT NULL DEFAULT 0,
  `is_visible`  BOOLEAN      NOT NULL DEFAULT TRUE,
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_gallery_category`  (`category`),
  INDEX `idx_gallery_visible`   (`is_visible`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ACTIVITY LOG ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id`          INT          NOT NULL AUTO_INCREMENT,
  `user_id`     INT          NOT NULL,
  `action`      VARCHAR(100) NOT NULL,
  `entity`      VARCHAR(80)  NOT NULL,
  `entity_id`   INT          NULL,
  `description` TEXT         NULL,
  `ip_address`  VARCHAR(45)  NULL,
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_log_user`   (`user_id`),
  INDEX `idx_log_entity` (`entity`),
  INDEX `idx_log_date`   (`created_at`),
  CONSTRAINT `fk_log_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── PAGE VIEWS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `page_views` (
  `id`         INT          NOT NULL AUTO_INCREMENT,
  `path`       VARCHAR(255) NOT NULL,
  `ip_address` VARCHAR(45)  NULL,
  `user_agent` VARCHAR(500) NULL,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_pv_path` (`path`),
  INDEX `idx_pv_date` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
--  SAMPLE DATA (minimal bootstrap)
-- ============================================================

-- Default admin user  (password: Admin@1234)
INSERT IGNORE INTO `users` (`username`, `email`, `password`, `full_name`, `role`) VALUES
('superadmin', 'superadmin@ftik.unismu.ac.id',
 '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'Super Administrator', 'SUPERADMIN'),
('admin', 'admin@ftik.unismu.ac.id',
 '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'Administrator FTIK', 'ADMIN'),
('editor', 'editor@ftik.unismu.ac.id',
 '$2a$12$V9qd0wXF9gL1tM2hU5pRPOa3RZ1ZN9Fo2Gp0w6Rd4r7yNWGYZ9Lq6',
 'Editor Konten FTIK', 'EDITOR');

-- Default settings
INSERT IGNORE INTO `settings` (`key`, `value`, `group`, `label`, `type`) VALUES
('site_name',     'FTIK UNISMU',          'general',    'Nama Website',    'text'),
('site_tagline',  'Quality is Our Tradition', 'general','Tagline',         'text'),
('site_email',    'ftik@unismu.ac.id',    'general',    'Email Kontak',    'email'),
('site_phone',    '(0264) 123-4567',      'general',    'Nomor Telepon',   'text'),
('primary_color', '#2563eb',              'appearance', 'Warna Utama',     'color'),
('accent_color',  '#f59e0b',              'appearance', 'Warna Aksen',     'color'),
('meta_title',    'FTIK UNISMU – Fakultas Teknik dan Ilmu Komputer', 'seo', 'Meta Title', 'text');

-- ============================================================
--  USEFUL VIEWS
-- ============================================================

-- Published news with author info
CREATE OR REPLACE VIEW `v_published_news` AS
SELECT
  n.id, n.title, n.title_en, n.slug, n.excerpt, n.thumbnail,
  n.category, n.featured, n.view_count, n.published_at,
  u.full_name AS author_name, u.avatar AS author_avatar
FROM news n
JOIN users u ON n.author_id = u.id
WHERE n.status = 'PUBLISH'
ORDER BY n.published_at DESC;

-- Active announcements
CREATE OR REPLACE VIEW `v_active_announcements` AS
SELECT
  a.id, a.title, a.title_en, a.content, a.category,
  a.priority, a.start_date, a.end_date,
  u.full_name AS author_name
FROM announcements a
JOIN users u ON a.author_id = u.id
WHERE a.status = 'ACTIVE'
  AND (a.end_date IS NULL OR a.end_date >= CURDATE())
ORDER BY
  FIELD(a.priority, 'HIGH', 'NORMAL', 'LOW'),
  a.created_at DESC;

-- Dashboard stats
CREATE OR REPLACE VIEW `v_dashboard_stats` AS
SELECT
  (SELECT COUNT(*) FROM news)                        AS total_news,
  (SELECT COUNT(*) FROM news WHERE status='PUBLISH') AS published_news,
  (SELECT COUNT(*) FROM announcements)               AS total_announcements,
  (SELECT COUNT(*) FROM announcements WHERE status='ACTIVE') AS active_announcements,
  (SELECT COUNT(*) FROM media)                       AS total_media,
  (SELECT COALESCE(SUM(size),0) FROM media)          AS total_media_size,
  (SELECT COUNT(*) FROM users WHERE is_active=1)     AS active_users,
  (SELECT COUNT(*) FROM page_views WHERE DATE(created_at)=CURDATE()) AS views_today;

-- ============================================================
--  STORED PROCEDURES
-- ============================================================

DELIMITER $$

-- Increment news view count
DROP PROCEDURE IF EXISTS `sp_increment_news_view` $$
CREATE PROCEDURE `sp_increment_news_view`(IN p_news_id INT)
BEGIN
  UPDATE news SET view_count = view_count + 1 WHERE id = p_news_id;
END $$

-- Track link click
DROP PROCEDURE IF EXISTS `sp_track_link_click`(IN p_link_id INT)
$$
CREATE PROCEDURE `sp_track_link_click`(IN p_link_id INT)
BEGIN
  UPDATE external_links SET click_count = click_count + 1 WHERE id = p_link_id;
END $$

-- Clean expired refresh tokens
DROP PROCEDURE IF EXISTS `sp_clean_expired_tokens` $$
CREATE PROCEDURE `sp_clean_expired_tokens`()
BEGIN
  DELETE FROM refresh_tokens WHERE expires_at < NOW();
  SELECT ROW_COUNT() AS deleted_count;
END $$

-- Get menu tree (recursive)
DROP PROCEDURE IF EXISTS `sp_get_menu_tree` $$
CREATE PROCEDURE `sp_get_menu_tree`()
BEGIN
  WITH RECURSIVE menu_tree AS (
    SELECT id, label, label_en, href, icon, parent_id, sort_order, target, is_visible, 0 AS depth
    FROM menus WHERE parent_id IS NULL AND is_visible = 1
    UNION ALL
    SELECT m.id, m.label, m.label_en, m.href, m.icon, m.parent_id, m.sort_order, m.target, m.is_visible, mt.depth + 1
    FROM menus m
    INNER JOIN menu_tree mt ON m.parent_id = mt.id
    WHERE m.is_visible = 1
  )
  SELECT * FROM menu_tree ORDER BY parent_id, sort_order;
END $$

DELIMITER ;

-- ============================================================
--  INDEXES for performance
-- ============================================================

-- Full-text search on news
ALTER TABLE `news`
  ADD FULLTEXT INDEX IF NOT EXISTS `ft_news_title_content` (`title`, `excerpt`, `content`);

ALTER TABLE `announcements`
  ADD FULLTEXT INDEX IF NOT EXISTS `ft_ann_title_content` (`title`, `content`);
