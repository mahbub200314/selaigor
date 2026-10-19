INSERT INTO product_images (product_id, image_url, sort_order)
SELECT p.id, gallery.image_url, gallery.sort_order
FROM (
  SELECT 'linen-blend-draped-saree' AS slug, 'https://media.aarong.com/media/catalog/product/0/4/0410000114840.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640' AS image_url, 2 AS sort_order
  UNION ALL SELECT 'linen-blend-draped-saree', 'https://media.aarong.com/media/catalog/product/0/4/0410000119808.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 3
  UNION ALL SELECT 'linen-blend-draped-saree', 'https://media.aarong.com/media/catalog/product/0/4/0410000118906.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 4
  UNION ALL SELECT 'embroidered-everyday-kurti', 'https://media.aarong.com/media/catalog/product/2/7/2703260021801.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 2
  UNION ALL SELECT 'embroidered-everyday-kurti', 'https://media.aarong.com/media/catalog/product/0/4/0410000114840.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 3
  UNION ALL SELECT 'embroidered-everyday-kurti', 'https://media.aarong.com/media/catalog/product/0/4/0410000119808.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 4
  UNION ALL SELECT 'floral-wrap-midi-dress', 'https://media.aarong.com/media/catalog/product/0/4/0410000114840.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 2
  UNION ALL SELECT 'floral-wrap-midi-dress', 'https://media.aarong.com/media/catalog/product/0/4/0410000118906.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 3
  UNION ALL SELECT 'floral-wrap-midi-dress', 'https://i.pinimg.com/1200x/70/28/28/702828f30d49c326d8e59e00ff2f136b.jpg', 4
  UNION ALL SELECT 'textured-cotton-three-piece', 'https://media.aarong.com/media/catalog/product/0/4/0410000119808.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 2
  UNION ALL SELECT 'textured-cotton-three-piece', 'https://media.aarong.com/media/catalog/product/0/4/0410000118906.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 3
  UNION ALL SELECT 'textured-cotton-three-piece', 'https://i.pinimg.com/1200x/70/28/28/702828f30d49c326d8e59e00ff2f136b.jpg', 4
  UNION ALL SELECT 'soft-modal-lounge-set', 'https://media.aarong.com/media/catalog/product/2/7/2703260021801.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 2
  UNION ALL SELECT 'soft-modal-lounge-set', 'https://media.aarong.com/media/catalog/product/0/4/0410000119808.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 3
  UNION ALL SELECT 'soft-modal-lounge-set', 'https://i.pinimg.com/1200x/70/28/28/702828f30d49c326d8e59e00ff2f136b.jpg', 4
  UNION ALL SELECT 'rainbow-party-frock', 'https://i.pinimg.com/1200x/c0/de/a9/c0dea9dd1e9704627225e9fdde9c82eb.jpg', 2
  UNION ALL SELECT 'rainbow-party-frock', 'https://i.pinimg.com/736x/9a/41/3e/9a413edb8c5c7aa356a6d09c2c39e3ba.jpg', 3
  UNION ALL SELECT 'rainbow-party-frock', 'https://media.aarong.com/media/catalog/category/jr-girls-sbc-puja-regular-17-09-2026-SM.png?width=640', 4
  UNION ALL SELECT 'mini-explorer-cotton-coord', 'https://i.pinimg.com/1200x/60/72/00/6072005b0530d343d60ae3458bded161.jpg', 2
  UNION ALL SELECT 'mini-explorer-cotton-coord', 'https://media.aarong.com/media/catalog/category/jr-girls-sbc-puja-regular-17-09-2026-SM.png?width=640', 3
  UNION ALL SELECT 'mini-explorer-cotton-coord', 'https://media.aarong.com/media/catalog/product/1/3/1330000000944.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 4
  UNION ALL SELECT 'cloud-soft-newborn-set', 'https://i.pinimg.com/1200x/60/72/00/6072005b0530d343d60ae3458bded161.jpg', 2
  UNION ALL SELECT 'cloud-soft-newborn-set', 'https://i.pinimg.com/1200x/c0/de/a9/c0dea9dd1e9704627225e9fdde9c82eb.jpg', 3
  UNION ALL SELECT 'cloud-soft-newborn-set', 'https://media.aarong.com/media/catalog/product/1/3/1330000000824.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640', 4
  UNION ALL SELECT 'cozy-hooded-winter-suit', 'https://i.pinimg.com/1200x/60/72/00/6072005b0530d343d60ae3458bded161.jpg', 2
  UNION ALL SELECT 'cozy-hooded-winter-suit', 'https://i.pinimg.com/1200x/c0/de/a9/c0dea9dd1e9704627225e9fdde9c82eb.jpg', 3
  UNION ALL SELECT 'cozy-hooded-winter-suit', 'https://i.pinimg.com/736x/9a/41/3e/9a413edb8c5c7aa356a6d09c2c39e3ba.jpg', 4
  UNION ALL SELECT 'little-bloom-everyday-dress', 'https://i.pinimg.com/1200x/60/72/00/6072005b0530d343d60ae3458bded161.jpg', 2
  UNION ALL SELECT 'little-bloom-everyday-dress', 'https://i.pinimg.com/1200x/c0/de/a9/c0dea9dd1e9704627225e9fdde9c82eb.jpg', 3
  UNION ALL SELECT 'little-bloom-everyday-dress', 'https://i.pinimg.com/736x/9a/41/3e/9a413edb8c5c7aa356a6d09c2c39e3ba.jpg', 4
) AS gallery
JOIN products p ON p.slug = gallery.slug
WHERE NOT EXISTS (
  SELECT 1
  FROM product_images existing
  WHERE existing.product_id = p.id
    AND existing.sort_order = gallery.sort_order
);

INSERT INTO product_colors (product_id, color_name, color_code)
SELECT p.id, color.name, color.code
FROM products p
JOIN (
  SELECT 'Pink' AS name, '#F9A8D4' AS code
  UNION ALL SELECT 'White', '#FFFFFF'
  UNION ALL SELECT 'Navy', '#1E3A5F'
) AS color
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
  SELECT 1
  FROM product_colors existing
  WHERE existing.product_id = p.id
    AND existing.color_name = color.name
);
