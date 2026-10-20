INSERT INTO categories (name, slug, main_category, image)
SELECT
  'Mother & Child Matching',
  'mother-child-matching',
  'women',
  'https://i.pinimg.com/1200x/1a/ee/26/1aee264420037e074cafe0a449cf447d.jpg'
WHERE NOT EXISTS (
  SELECT 1
  FROM categories
  WHERE slug = 'mother-child-matching' COLLATE utf8mb4_0900_ai_ci
);

UPDATE products product
JOIN categories category
  ON category.slug = 'mother-child-matching' COLLATE utf8mb4_0900_ai_ci
SET product.category_id = category.id
WHERE product.is_mother_child_matching = 1;
