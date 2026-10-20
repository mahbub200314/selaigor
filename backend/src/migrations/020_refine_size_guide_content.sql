ALTER TABLE size_guide_content
  ADD COLUMN women_image_url VARCHAR(500) NOT NULL DEFAULT 'https://i.pinimg.com/736x/78/3a/9b/783a9ba5611bae65969e96c623e30413.jpg',
  ADD COLUMN kids_image_url VARCHAR(500) NOT NULL DEFAULT 'https://i.pinimg.com/736x/98/46/ee/9846ee58642d7cc5272e54e5043cc086.jpg';

UPDATE size_guide_content
SET title = 'Size Guide',
    description = 'Use the measurement diagrams and instructions below to find the right fit. Exact size charts are available on each product page.'
WHERE id = 1;

UPDATE size_guide_sections
SET title = 'Use the Product Size Chart',
    description = 'Each product can have its own fit. On the product page, choose View Size Chart and compare the listed measurements with your body or a garment that fits you well. Use that product''s chart for numeric sizes; do not assume one size is identical across every style.'
WHERE section_number = 1;

UPDATE size_guide_sections
SET title = 'Measure Carefully',
    description = 'Use a soft measuring tape over light clothing. Keep the tape level and comfortably close to the body without pulling it tight. Stand naturally, and ask someone to help with shoulder, sleeve, and length measurements.'
WHERE section_number = 2;

UPDATE size_guide_sections
SET title = 'Women: Key Body Measurements',
    description = 'Bust: measure around the fullest part of the bust, keeping the tape level. Waist: measure around the natural waist, the narrowest part of the torso. Hip: measure around the fullest part of the hips and seat.'
WHERE section_number = 3;

UPDATE size_guide_sections
SET title = 'Women: Garment Length Measurements',
    description = 'Shoulder: measure from one shoulder point to the other across the back. Sleeve: measure from the shoulder point to the desired sleeve end. Dress length: measure from the shoulder beside the neck down to the desired hem.'
WHERE section_number = 4;

UPDATE size_guide_sections
SET title = 'Kids: Key Body Measurements',
    description = 'Height: measure standing barefoot from the top of the head to the floor. Chest: measure around the fullest part of the chest with the tape level. Waist: measure around the natural waist. Keep a child relaxed and do not pull the tape tight.'
WHERE section_number = 5;

UPDATE size_guide_sections
SET title = 'Kids: Garment Measurements & Fit',
    description = 'Shoulder: measure from shoulder point to shoulder point. Sleeve: measure from the shoulder point to the wrist or desired sleeve end. Top or dress length: measure from the shoulder beside the neck to the desired hem. Trouser length: measure from the waist to the ankle. When between sizes, check the product chart and allow comfortable room to move.'
WHERE section_number = 6;

CREATE TABLE IF NOT EXISTS size_guide_measurement_points (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  audience ENUM('women', 'kids') NOT NULL,
  body_part VARCHAR(100) NOT NULL,
  how_to_measure VARCHAR(1000) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_size_guide_measurement_point (audience, body_part)
);

INSERT IGNORE INTO size_guide_measurement_points
  (audience, body_part, how_to_measure, sort_order)
VALUES
  ('women', 'Bust', 'Measure around the fullest part of the bust, keeping the tape level across the back.', 1),
  ('women', 'Waist', 'Measure around the natural waist, usually the narrowest part of the torso.', 2),
  ('women', 'Hip', 'Measure around the fullest part of the hips and seat.', 3),
  ('women', 'Shoulder', 'Measure across the back from one shoulder point to the other.', 4),
  ('women', 'Sleeve length', 'Measure from the shoulder point along the arm to the desired sleeve end.', 5),
  ('women', 'Dress length', 'Measure from the shoulder beside the neck down to the desired hem.', 6),
  ('kids', 'Height', 'With the child barefoot and standing straight, measure from the top of the head to the floor.', 1),
  ('kids', 'Chest', 'Measure around the fullest part of the chest with the tape level and comfortably loose.', 2),
  ('kids', 'Waist', 'Measure around the child''s natural waist without pulling the tape tight.', 3),
  ('kids', 'Shoulder', 'Measure across the back from shoulder point to shoulder point.', 4),
  ('kids', 'Sleeve length', 'Measure from the shoulder point to the wrist or desired sleeve end.', 5),
  ('kids', 'Top / dress length', 'Measure from the shoulder beside the neck down to the desired hem.', 6),
  ('kids', 'Trouser length', 'Measure from the waist down the side of the leg to the ankle.', 7);
