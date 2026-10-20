INSERT INTO product_colors (product_id, color_name, color_code)
SELECT product.id, color.name, color.code
FROM products product
JOIN (
  SELECT 'Pink' AS name, '#F9A8D4' AS code
  UNION ALL SELECT 'White', '#FFFFFF'
  UNION ALL SELECT 'Navy', '#1E3A5F'
) AS color
WHERE product.is_mother_child_matching = 1
  AND NOT EXISTS (
    SELECT 1
    FROM product_colors existing
    WHERE existing.product_id = product.id
      AND existing.color_name = color.name COLLATE utf8mb4_0900_ai_ci
  );
