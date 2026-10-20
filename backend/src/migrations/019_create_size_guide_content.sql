CREATE TABLE IF NOT EXISTS size_guide_content (
  id TINYINT NOT NULL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description VARCHAR(2000) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS size_guide_sections (
  section_number TINYINT NOT NULL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description VARCHAR(2000) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO size_guide_content (id, title, description)
VALUES (
  1,
  'Size Guide',
  'Use the measurement diagrams and instructions below to find the right fit. Exact size charts are available on each product page.'
);

INSERT IGNORE INTO size_guide_sections (section_number, title, description)
VALUES
  (1, 'Use the Product Size Chart', 'Each product can have its own fit. On the product page, choose View Size Chart and compare the listed measurements with your body or a garment that fits you well. Use that product''s chart for numeric sizes; do not assume one size is identical across every style.'),
  (2, 'Measure Carefully', 'Use a soft measuring tape over light clothing. Keep the tape level and comfortably close to the body without pulling it tight. Stand naturally, and ask someone to help with shoulder, sleeve, and length measurements.'),
  (3, 'Women: Key Body Measurements', 'Bust: measure around the fullest part of the bust, keeping the tape level. Waist: measure around the natural waist, the narrowest part of the torso. Hip: measure around the fullest part of the hips and seat.'),
  (4, 'Women: Garment Length Measurements', 'Shoulder: measure from one shoulder point to the other across the back. Sleeve: measure from the shoulder point to the desired sleeve end. Dress length: measure from the shoulder beside the neck down to the desired hem.'),
  (5, 'Kids: Key Body Measurements', 'Height: measure standing barefoot from the top of the head to the floor. Chest: measure around the fullest part of the chest with the tape level. Waist: measure around the natural waist. Keep a child relaxed and do not pull the tape tight.'),
  (6, 'Kids: Garment Measurements & Fit', 'Shoulder: measure from shoulder point to shoulder point. Sleeve: measure from the shoulder point to the wrist or desired sleeve end. Top or dress length: measure from the shoulder beside the neck to the desired hem. Trouser length: measure from the waist to the ankle. When between sizes, check the product chart and allow comfortable room to move.');
