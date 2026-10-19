UPDATE product_images AS image
JOIN products AS product ON product.id = image.product_id
JOIN (
  SELECT 'linen-blend-draped-saree' AS slug, 'https://media.aarong.com/media/catalog/product/2/7/2703260058701.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640' AS image_url
  UNION ALL SELECT 'embroidered-everyday-kurti', 'https://i.pinimg.com/1200x/70/28/28/702828f30d49c326d8e59e00ff2f136b.jpg'
  UNION ALL SELECT 'floral-wrap-midi-dress', 'https://media.aarong.com/media/catalog/product/0/4/0410000119808.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640'
  UNION ALL SELECT 'textured-cotton-three-piece', 'https://media.aarong.com/media/catalog/product/0/4/0410000114840.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640'
  UNION ALL SELECT 'soft-modal-lounge-set', 'https://media.aarong.com/media/catalog/product/0/4/0410000118906.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640'
  UNION ALL SELECT 'rainbow-party-frock', 'https://i.pinimg.com/1200x/60/72/00/6072005b0530d343d60ae3458bded161.jpg'
  UNION ALL SELECT 'mini-explorer-cotton-coord', 'https://i.pinimg.com/1200x/c0/de/a9/c0dea9dd1e9704627225e9fdde9c82eb.jpg'
  UNION ALL SELECT 'cloud-soft-newborn-set', 'https://i.pinimg.com/736x/9a/41/3e/9a413edb8c5c7aa356a6d09c2c39e3ba.jpg'
  UNION ALL SELECT 'cozy-hooded-winter-suit', 'https://media.aarong.com/media/catalog/category/jr-girls-sbc-puja-regular-17-09-2026-SM.png?width=640'
  UNION ALL SELECT 'little-bloom-everyday-dress', 'https://media.aarong.com/media/catalog/product/1/3/1330000000824.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640'
) AS existing_catalog_image ON existing_catalog_image.slug = product.slug
SET image.image_url = existing_catalog_image.image_url
WHERE image.sort_order = 1;
