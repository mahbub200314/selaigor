-- Safe starter configuration. It gives the current catalogue usable defaults;
-- future admin tools may create narrower profiles or override them per product.
INSERT INTO measurement_profiles (name, audience, description)
SELECT 'Women Basic Garment', 'women', 'Default women profile. Create product-specific profiles for kurti, gown, blouse, or three-piece as needed.'
WHERE NOT EXISTS (SELECT 1 FROM measurement_profiles WHERE name = 'Women Basic Garment');

INSERT INTO measurement_profiles (name, audience, description)
SELECT 'Kids Basic Garment', 'kids', 'Default kids profile. Create product-specific profiles as needed.'
WHERE NOT EXISTS (SELECT 1 FROM measurement_profiles WHERE name = 'Kids Basic Garment');

INSERT INTO measurement_profile_fields (profile_id, field_key, label, example_value, is_required, sort_order)
SELECT p.id, v.field_key, v.label, v.example_value, v.is_required, v.sort_order
FROM measurement_profiles p
JOIN (
  SELECT 'height' field_key, 'Height' label, '60 in' example_value, 1 is_required, 1 sort_order UNION ALL
  SELECT 'weight', 'Weight (optional)', '55 kg', 0, 2 UNION ALL
  SELECT 'age', 'Age (optional)', '25', 0, 3 UNION ALL
  SELECT 'bust', 'Bust', '36 in', 1, 4 UNION ALL
  SELECT 'waist', 'Waist', '30 in', 1, 5 UNION ALL
  SELECT 'hip', 'Hip', '38 in', 1, 6 UNION ALL
  SELECT 'shoulder', 'Shoulder', '14.5 in', 1, 7 UNION ALL
  SELECT 'armhole', 'Armhole', '16 in', 1, 8 UNION ALL
  SELECT 'sleeve_length', 'Sleeve Length', '20 in', 1, 9 UNION ALL
  SELECT 'wrist', 'Wrist', '7 in', 1, 10 UNION ALL
  SELECT 'dress_length', 'Dress Length', '42 in', 1, 11 UNION ALL
  SELECT 'pant_length', 'Pant Length', '38 in', 0, 12 UNION ALL
  SELECT 'kameez_length', 'Kameez Length', '40 in', 0, 13
) v
WHERE p.name = 'Women Basic Garment'
  AND NOT EXISTS (SELECT 1 FROM measurement_profile_fields f WHERE f.profile_id = p.id AND f.field_key = v.field_key);

INSERT INTO measurement_profile_fields (profile_id, field_key, label, example_value, is_required, sort_order)
SELECT p.id, v.field_key, v.label, v.example_value, 1, v.sort_order
FROM measurement_profiles p
JOIN (
  SELECT 'age' field_key, 'Age' label, '5 years' example_value, 1 sort_order UNION ALL
  SELECT 'height', 'Height', '42 in', 2 UNION ALL
  SELECT 'chest', 'Chest', '24 in', 3 UNION ALL
  SELECT 'waist', 'Waist', '22 in', 4 UNION ALL
  SELECT 'shoulder', 'Shoulder', '10 in', 5 UNION ALL
  SELECT 'sleeve_length', 'Sleeve Length', '14 in', 6 UNION ALL
  SELECT 'dress_length', 'Dress Length', '26 in', 7 UNION ALL
  SELECT 'pant_length', 'Pant Length', '24 in', 8
) v
WHERE p.name = 'Kids Basic Garment'
  AND NOT EXISTS (SELECT 1 FROM measurement_profile_fields f WHERE f.profile_id = p.id AND f.field_key = v.field_key);

UPDATE products p
JOIN categories c ON c.id = p.category_id
JOIN measurement_profiles mp ON mp.name = CASE WHEN LOWER(c.name) LIKE '%baby%' OR LOWER(c.name) LIKE '%newborn%' THEN 'Kids Basic Garment' ELSE 'Women Basic Garment' END
SET p.measurement_profile_id = mp.id,
    p.supports_custom_measurement = 1,
    p.supports_kids_matching = CASE WHEN mp.audience = 'women' THEN 1 ELSE 0 END
WHERE p.measurement_profile_id IS NULL;

INSERT IGNORE INTO product_sizes (product_id, size_label, size_group, sort_order)
SELECT p.id, v.size_label,
  CASE WHEN LOWER(c.name) LIKE '%baby%' OR LOWER(c.name) LIKE '%newborn%' THEN 'kids' ELSE 'women' END,
  v.sort_order
FROM products p
JOIN categories c ON c.id = p.category_id
JOIN (
  SELECT 'XS' size_label, 1 sort_order UNION ALL SELECT 'S', 2 UNION ALL SELECT 'M', 3 UNION ALL
  SELECT 'L', 4 UNION ALL SELECT 'XL', 5 UNION ALL SELECT 'XXL', 6 UNION ALL SELECT 'XXXL', 7
) v
WHERE LOWER(c.name) NOT LIKE '%baby%' AND LOWER(c.name) NOT LIKE '%newborn%';

INSERT IGNORE INTO product_sizes (product_id, size_label, size_group, sort_order)
SELECT p.id, v.size_label, 'kids', v.sort_order
FROM products p
JOIN categories c ON c.id = p.category_id
JOIN (
  SELECT '1-2 Years' size_label, 1 sort_order UNION ALL SELECT '2-3 Years', 2 UNION ALL
  SELECT '3-4 Years', 3 UNION ALL SELECT '4-5 Years', 4 UNION ALL SELECT '5-6 Years', 5 UNION ALL
  SELECT '6-7 Years', 6 UNION ALL SELECT '7-8 Years', 7 UNION ALL SELECT '8-10 Years', 8 UNION ALL
  SELECT '10-12 Years', 9
) v
WHERE LOWER(c.name) LIKE '%baby%' OR LOWER(c.name) LIKE '%newborn%';
