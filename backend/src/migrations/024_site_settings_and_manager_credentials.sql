-- Migration 024: Create site_settings table and add plain_password to users for admin credential management

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(50) NOT NULL PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
('logo_url', '/selaigor1.png'),
('site_name', 'Selaigor'),
('manager_permissions', '["dashboard","orders","products","categories","size_guide"]');

