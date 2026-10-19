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
  measurement_profile_id
)
SELECT
  c.id,
  seed.title,
  seed.slug,
  seed.description,
  seed.fabric_information,
  'Gentle hand wash or follow the garment care label. Do not bleach.',
  'Standard delivery available across Bangladesh.',
  seed.price,
  seed.stock,
  1,
  profile.id
FROM (
  SELECT 'womens-sarees' AS category_slug, 'Linen Blend Draped Saree' AS title, 'linen-blend-draped-saree' AS slug,
    'A graceful everyday saree with a soft drape and subtle woven detailing.' AS description, 'Linen-cotton blend' AS fabric_information, 3400.00 AS price, 12 AS stock, 'women' AS audience
  UNION ALL SELECT 'womens-kurtis', 'Embroidered Everyday Kurti', 'embroidered-everyday-kurti',
    'A comfortable straight-cut kurti with delicate embroidery for everyday styling.', 'Cotton', 1390.00, 18, 'women'
  UNION ALL SELECT 'womens-dresses', 'Floral Wrap Midi Dress', 'floral-wrap-midi-dress',
    'A lightweight floral wrap dress with an adjustable waist tie and flowing skirt.', 'Rayon', 1850.00, 14, 'women'
  UNION ALL SELECT 'womens-salwar-kameez', 'Textured Cotton Three-Piece', 'textured-cotton-three-piece',
    'A coordinated three-piece set featuring a textured kameez, matching bottom and dupatta.', 'Textured cotton', 2650.00, 10, 'women'
  UNION ALL SELECT 'womens-nightwear', 'Soft Modal Lounge Set', 'soft-modal-lounge-set',
    'A relaxed two-piece lounge set made for breathable comfort at home.', 'Modal blend', 1590.00, 16, 'women'
  UNION ALL SELECT 'baby-girls', 'Rainbow Party Frock', 'rainbow-party-frock',
    'A cheerful occasion frock with a soft lining and a comfortable fit for little celebrations.', 'Cotton blend', 1450.00, 12, 'kids'
  UNION ALL SELECT 'baby-boys', 'Mini Explorer Cotton Co-ord', 'mini-explorer-cotton-coord',
    'A playful top and bottom set designed for comfortable everyday adventures.', 'Cotton', 1090.00, 16, 'kids'
  UNION ALL SELECT 'newborn-essentials', 'Cloud Soft Newborn Set', 'cloud-soft-newborn-set',
    'A gentle newborn clothing set with soft seams for delicate skin.', 'Organic cotton', 890.00, 20, 'kids'
  UNION ALL SELECT 'baby-winterwear', 'Cozy Hooded Winter Suit', 'cozy-hooded-winter-suit',
    'A warm hooded outfit to keep little ones cozy on cool days.', 'Brushed cotton fleece', 1690.00, 9, 'kids'
  UNION ALL SELECT 'baby-girls', 'Little Bloom Everyday Dress', 'little-bloom-everyday-dress',
    'A soft printed dress with an easy fit for playtime and family outings.', 'Cotton', 990.00, 18, 'kids'
) AS seed
JOIN categories c ON c.slug = seed.category_slug AND c.main_category = seed.audience
JOIN measurement_profiles profile
  ON profile.name = CASE seed.audience
    WHEN 'kids' THEN 'Kids Basic Garment'
    ELSE 'Women Basic Garment'
  END
  AND profile.is_active = 1
WHERE NOT EXISTS (
  SELECT 1 FROM products existing WHERE existing.slug = seed.slug
);

INSERT INTO product_images (product_id, image_url, sort_order)
SELECT p.id, seed.image_url, 1
FROM (
  SELECT 'linen-blend-draped-saree' AS slug, 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85' AS image_url
  UNION ALL SELECT 'embroidered-everyday-kurti', 'https://images.unsplash.com/photo-1594736797933-d0a9ba0a1b86?auto=format&fit=crop&w=900&q=85'
  UNION ALL SELECT 'floral-wrap-midi-dress', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85'
  UNION ALL SELECT 'textured-cotton-three-piece', 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=900&q=85'
  UNION ALL SELECT 'soft-modal-lounge-set', 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=85'
  UNION ALL SELECT 'rainbow-party-frock', 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85'
  UNION ALL SELECT 'mini-explorer-cotton-coord', 'https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=900&q=85'
  UNION ALL SELECT 'cloud-soft-newborn-set', 'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=900&q=85'
  UNION ALL SELECT 'cozy-hooded-winter-suit', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85'
  UNION ALL SELECT 'little-bloom-everyday-dress', 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85&sig=2'
) AS seed
JOIN products p ON p.slug = seed.slug
WHERE NOT EXISTS (
  SELECT 1 FROM product_images existing WHERE existing.product_id = p.id
);

INSERT INTO product_sizes (product_id, size_label, size_group, sort_order)
SELECT p.id, sizes.size_label, c.main_category, sizes.sort_order
FROM products p
JOIN categories c ON c.id = p.category_id
JOIN (
  SELECT 'women' AS audience, 'XS' AS size_label, 1 AS sort_order
  UNION ALL SELECT 'women', 'S', 2
  UNION ALL SELECT 'women', 'M', 3
  UNION ALL SELECT 'women', 'L', 4
  UNION ALL SELECT 'women', 'XL', 5
  UNION ALL SELECT 'women', 'XXL', 6
  UNION ALL SELECT 'kids', '0-3 Months', 1
  UNION ALL SELECT 'kids', '3-6 Months', 2
  UNION ALL SELECT 'kids', '6-12 Months', 3
  UNION ALL SELECT 'kids', '1-2 Years', 4
  UNION ALL SELECT 'kids', '2-3 Years', 5
  UNION ALL SELECT 'kids', '3-4 Years', 6
  UNION ALL SELECT 'kids', '4-5 Years', 7
) AS sizes ON sizes.audience = c.main_category
WHERE p.slug IN (
  'linen-blend-draped-saree',
  'embroidered-everyday-kurti',
  'floral-wrap-midi-dress',
  'textured-cotton-three-piece',
  'soft-modal-lounge-set',
  'rainbow-party-frock',
  'mini-explorer-cotton-coord',
  'cloud-soft-newborn-set',
  'cozy-hooded-winter-suit',
  'little-bloom-everyday-dress'
)
AND NOT EXISTS (
  SELECT 1 FROM product_sizes existing
  WHERE existing.product_id = p.id AND existing.size_label = sizes.size_label
);
