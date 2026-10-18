-- Run once against the application database before deploying the matching API.
-- The statements are deliberately additive so existing catalogue data remains intact.

ALTER TABLE products
  ADD COLUMN video_url VARCHAR(500) NULL AFTER description,
  ADD COLUMN fabric_information TEXT NULL AFTER video_url,
  ADD COLUMN care_instructions TEXT NULL AFTER fabric_information,
  ADD COLUMN delivery_information TEXT NULL AFTER care_instructions,
  ADD COLUMN supports_custom_measurement TINYINT(1) NOT NULL DEFAULT 0 AFTER stock,
  ADD COLUMN supports_kids_matching TINYINT(1) NOT NULL DEFAULT 0 AFTER supports_custom_measurement,
  ADD COLUMN measurement_profile_id INT NULL AFTER supports_kids_matching;

CREATE TABLE IF NOT EXISTS product_fabrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  fabric_name VARCHAR(100) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_fabrics_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_product_fabrics_product (product_id)
);

CREATE TABLE IF NOT EXISTS product_sizes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  size_label VARCHAR(50) NOT NULL,
  size_group ENUM('women', 'kids', 'unisex') NOT NULL DEFAULT 'women',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_sizes_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY uq_product_size (product_id, size_label),
  INDEX idx_product_sizes_product (product_id)
);

CREATE TABLE IF NOT EXISTS measurement_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  audience ENUM('women', 'kids') NOT NULL,
  description TEXT NULL,
  how_to_measure_video_url VARCHAR(500) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS measurement_profile_fields (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profile_id INT NOT NULL,
  field_key VARCHAR(80) NOT NULL,
  label VARCHAR(120) NOT NULL,
  example_value VARCHAR(80) NULL,
  is_required TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_measurement_fields_profile FOREIGN KEY (profile_id) REFERENCES measurement_profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uq_measurement_profile_field (profile_id, field_key),
  INDEX idx_measurement_fields_profile (profile_id)
);

ALTER TABLE products
  ADD CONSTRAINT fk_products_measurement_profile
  FOREIGN KEY (measurement_profile_id) REFERENCES measurement_profiles(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS size_charts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category_id INT NULL,
  product_id INT NULL,
  audience ENUM('women', 'kids', 'unisex') NOT NULL DEFAULT 'women',
  description TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_size_charts_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  CONSTRAINT fk_size_charts_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_size_charts_category (category_id),
  INDEX idx_size_charts_product (product_id)
);

CREATE TABLE IF NOT EXISTS size_chart_columns (
  id INT AUTO_INCREMENT PRIMARY KEY,
  size_chart_id INT NOT NULL,
  column_key VARCHAR(80) NOT NULL,
  label VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_size_chart_columns_chart FOREIGN KEY (size_chart_id) REFERENCES size_charts(id) ON DELETE CASCADE,
  UNIQUE KEY uq_size_chart_column (size_chart_id, column_key)
);

CREATE TABLE IF NOT EXISTS size_chart_rows (
  id INT AUTO_INCREMENT PRIMARY KEY,
  size_chart_id INT NOT NULL,
  size_label VARCHAR(50) NOT NULL,
  measurements JSON NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_size_chart_rows_chart FOREIGN KEY (size_chart_id) REFERENCES size_charts(id) ON DELETE CASCADE,
  INDEX idx_size_chart_rows_chart (size_chart_id)
);

CREATE TABLE IF NOT EXISTS measurement_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  order_item_id INT NULL,
  customer_reference VARCHAR(120) NULL,
  selection_type ENUM('standard', 'custom') NOT NULL,
  standard_size VARCHAR(50) NULL,
  unit ENUM('in', 'cm') NOT NULL DEFAULT 'in',
  measurements JSON NULL,
  reference_photo_url VARCHAR(500) NULL,
  confirmed_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_measurement_submissions_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_measurement_submissions_product (product_id),
  INDEX idx_measurement_submissions_customer (customer_reference)
);

-- Initial editable women chart. Admin tools can change its columns and rows later.
INSERT INTO size_charts (name, audience, description)
SELECT 'Women Standard Size Chart', 'women', 'Initial sample chart; edit from the future admin panel.'
WHERE NOT EXISTS (SELECT 1 FROM size_charts WHERE name = 'Women Standard Size Chart');

INSERT INTO size_chart_columns (size_chart_id, column_key, label, sort_order)
SELECT sc.id, v.column_key, v.label, v.sort_order
FROM size_charts sc
JOIN (
  SELECT 'size' AS column_key, 'Size' AS label, 1 AS sort_order UNION ALL
  SELECT 'bust', 'Bust', 2 UNION ALL SELECT 'waist', 'Waist', 3 UNION ALL
  SELECT 'hip', 'Hip', 4 UNION ALL SELECT 'shoulder', 'Shoulder', 5
) v
WHERE sc.name = 'Women Standard Size Chart'
  AND NOT EXISTS (SELECT 1 FROM size_chart_columns c WHERE c.size_chart_id = sc.id AND c.column_key = v.column_key);

INSERT INTO size_chart_rows (size_chart_id, size_label, measurements, sort_order)
SELECT sc.id, v.size_label, v.measurements, v.sort_order
FROM size_charts sc
JOIN (
  SELECT 'XS' size_label, JSON_OBJECT('bust', '32"', 'waist', '26"', 'hip', '34"', 'shoulder', '13.5"') measurements, 1 sort_order UNION ALL
  SELECT 'S', JSON_OBJECT('bust', '34"', 'waist', '28"', 'hip', '36"', 'shoulder', '14"'), 2 UNION ALL
  SELECT 'M', JSON_OBJECT('bust', '36"', 'waist', '30"', 'hip', '38"', 'shoulder', '14.5"'), 3 UNION ALL
  SELECT 'L', JSON_OBJECT('bust', '38"', 'waist', '32"', 'hip', '40"', 'shoulder', '15"'), 4 UNION ALL
  SELECT 'XL', JSON_OBJECT('bust', '40"', 'waist', '34"', 'hip', '42"', 'shoulder', '15.5"'), 5 UNION ALL
  SELECT 'XXL', JSON_OBJECT('bust', '42"', 'waist', '36"', 'hip', '44"', 'shoulder', '16"'), 6 UNION ALL
  SELECT 'XXXL', JSON_OBJECT('bust', '44"', 'waist', '38"', 'hip', '46"', 'shoulder', '16.5"'), 7
) v
WHERE sc.name = 'Women Standard Size Chart'
  AND NOT EXISTS (SELECT 1 FROM size_chart_rows r WHERE r.size_chart_id = sc.id AND r.size_label = v.size_label);
