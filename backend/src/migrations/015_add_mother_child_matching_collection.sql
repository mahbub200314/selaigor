SET @mother_matching_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'products'
    AND column_name = 'is_mother_child_matching'
);
SET @mother_matching_column_ddl = IF(
  @mother_matching_column_exists = 0,
  'ALTER TABLE products ADD COLUMN is_mother_child_matching TINYINT(1) NOT NULL DEFAULT 0 AFTER supports_kids_matching',
  'SELECT 1'
);
PREPARE mother_matching_column_statement FROM @mother_matching_column_ddl;
EXECUTE mother_matching_column_statement;
DEALLOCATE PREPARE mother_matching_column_statement;

INSERT INTO products (
  category_id,
  title,
  slug,
  description,
  fabric_information,
  care_instructions,
  delivery_information,
  price,
  stock,
  supports_custom_measurement,
  supports_kids_matching,
  is_mother_child_matching,
  measurement_profile_id
)
SELECT
  category.id,
  seed.title,
  seed.slug,
  seed.description,
  seed.fabric_information,
  'Gentle hand wash or follow the garment care label. Do not bleach.',
  'Standard delivery available across Bangladesh.',
  seed.price,
  seed.stock,
  0,
  1,
  1,
  profile.id
FROM (
  SELECT 'Mother & Daughter Floral Co-ord Set' AS title, 'mother-daughter-floral-coord-set' AS slug,
    'A coordinated floral outfit set designed for mothers and daughters to wear together.' AS description,
    'Cotton blend' AS fabric_information, 3690.00 AS price, 12 AS stock
  UNION ALL SELECT 'Mother & Son Classic Panjabi Set', 'mother-son-classic-panjabi-set',
    'A festive matching look pairing a classic women''s outfit with a little boy''s panjabi.', 'Cotton', 3290.00, 10
  UNION ALL SELECT 'Mother & Daughter Garden Party Set', 'mother-daughter-garden-party-set',
    'A cheerful coordinated set with soft prints for family outings and celebrations.', 'Lawn cotton', 3890.00, 8
  UNION ALL SELECT 'Mother & Son Everyday Cotton Set', 'mother-son-everyday-cotton-set',
    'Comfortable matching cotton styles for relaxed everyday moments together.', 'Cotton', 2990.00, 14
  UNION ALL SELECT 'Mother & Daughter Embroidered Set', 'mother-daughter-embroidered-set',
    'An elegant matching set with delicate embroidery for mother and daughter.', 'Cotton blend', 4290.00, 7
  UNION ALL SELECT 'Mother & Son Festive Print Set', 'mother-son-festive-print-set',
    'A festive printed matching outfit set for mothers and their sons.', 'Printed cotton', 3590.00, 9
  UNION ALL SELECT 'Mother & Daughter Soft Pastel Set', 'mother-daughter-soft-pastel-set',
    'Soft pastel tones bring a graceful coordinated look to mother-daughter days.', 'Rayon blend', 3490.00, 11
  UNION ALL SELECT 'Mother & Son Heritage Look Set', 'mother-son-heritage-look-set',
    'A timeless heritage-inspired matching set for special family gatherings.', 'Cotton blend', 3990.00, 6
  UNION ALL SELECT 'Mother & Daughter Celebration Set', 'mother-daughter-celebration-set',
    'A bright celebration-ready outfit set for matching mother and daughter style.', 'Linen-cotton blend', 4190.00, 8
  UNION ALL SELECT 'Mother & Son Weekend Matching Set', 'mother-son-weekend-matching-set',
    'An easy-to-wear coordinated set made for weekends and family adventures.', 'Cotton', 3190.00, 13
) AS seed
JOIN categories category
  ON category.slug = 'womens-dresses' COLLATE utf8mb4_0900_ai_ci
  AND category.main_category = 'women' COLLATE utf8mb4_0900_ai_ci
JOIN measurement_profiles profile
  ON profile.name = 'Women Basic Garment' COLLATE utf8mb4_0900_ai_ci
  AND profile.is_active = 1
WHERE NOT EXISTS (
  SELECT 1 FROM products existing WHERE existing.slug = seed.slug COLLATE utf8mb4_0900_ai_ci
);

INSERT INTO product_images (product_id, image_url, sort_order)
SELECT product.id, seed.image_url, 1
FROM (
  SELECT 'mother-daughter-floral-coord-set' AS slug,
    'https://i.pinimg.com/1200x/1a/ee/26/1aee264420037e074cafe0a449cf447d.jpg' AS image_url
  UNION ALL SELECT 'mother-son-classic-panjabi-set', 'https://i.pinimg.com/1200x/e5/17/3d/e5173dbfc119fd6baf403f626e489169.jpg'
  UNION ALL SELECT 'mother-daughter-garden-party-set', 'https://i.pinimg.com/736x/4c/46/fe/4c46fe3bf0db2901536de35ed04bb02a.jpg'
  UNION ALL SELECT 'mother-son-everyday-cotton-set', 'https://i.pinimg.com/736x/89/ce/93/89ce93bbdf0fdabe901c1282a6f14d55.jpg'
  UNION ALL SELECT 'mother-daughter-embroidered-set', 'https://i.pinimg.com/736x/1f/c6/5a/1fc65aebbdfbaf5ee2994e4ecac3b79d.jpg'
  UNION ALL SELECT 'mother-son-festive-print-set', 'https://i.pinimg.com/1200x/1a/ee/26/1aee264420037e074cafe0a449cf447d.jpg'
  UNION ALL SELECT 'mother-daughter-soft-pastel-set', 'https://i.pinimg.com/1200x/e5/17/3d/e5173dbfc119fd6baf403f626e489169.jpg'
  UNION ALL SELECT 'mother-son-heritage-look-set', 'https://i.pinimg.com/736x/4c/46/fe/4c46fe3bf0db2901536de35ed04bb02a.jpg'
  UNION ALL SELECT 'mother-daughter-celebration-set', 'https://i.pinimg.com/736x/89/ce/93/89ce93bbdf0fdabe901c1282a6f14d55.jpg'
  UNION ALL SELECT 'mother-son-weekend-matching-set', 'https://i.pinimg.com/736x/1f/c6/5a/1fc65aebbdfbaf5ee2994e4ecac3b79d.jpg'
) AS seed
JOIN products product
  ON product.slug = seed.slug COLLATE utf8mb4_0900_ai_ci
  AND product.is_mother_child_matching = 1
WHERE NOT EXISTS (
  SELECT 1 FROM product_images existing WHERE existing.product_id = product.id
);

INSERT INTO product_sizes (product_id, size_label, size_group, sort_order)
SELECT product.id, sizes.size_label, 'unisex', sizes.sort_order
FROM products product
JOIN (
  SELECT 'mother-daughter-floral-coord-set' AS slug, 'Adult S + Child 2-3 Years' AS size_label, 1 AS sort_order
  UNION ALL SELECT 'mother-daughter-floral-coord-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-daughter-floral-coord-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-son-classic-panjabi-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-son-classic-panjabi-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-son-classic-panjabi-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-daughter-garden-party-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-daughter-garden-party-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-daughter-garden-party-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-son-everyday-cotton-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-son-everyday-cotton-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-son-everyday-cotton-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-daughter-embroidered-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-daughter-embroidered-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-daughter-embroidered-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-son-festive-print-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-son-festive-print-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-son-festive-print-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-daughter-soft-pastel-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-daughter-soft-pastel-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-daughter-soft-pastel-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-son-heritage-look-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-son-heritage-look-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-son-heritage-look-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-daughter-celebration-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-daughter-celebration-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-daughter-celebration-set', 'Adult L + Child 4-5 Years', 3
  UNION ALL SELECT 'mother-son-weekend-matching-set', 'Adult S + Child 2-3 Years', 1
  UNION ALL SELECT 'mother-son-weekend-matching-set', 'Adult M + Child 3-4 Years', 2
  UNION ALL SELECT 'mother-son-weekend-matching-set', 'Adult L + Child 4-5 Years', 3
) AS sizes ON product.slug = sizes.slug COLLATE utf8mb4_0900_ai_ci
WHERE product.is_mother_child_matching = 1
  AND NOT EXISTS (
    SELECT 1
    FROM product_sizes existing
    WHERE existing.product_id = product.id
      AND existing.size_label = sizes.size_label COLLATE utf8mb4_0900_ai_ci
  );
