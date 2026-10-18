-- Replace catalogue image URLs while leaving hero_slides unchanged.
UPDATE categories
SET image = CASE
  WHEN LOWER(CONCAT(name, ' ', slug)) LIKE '%baby%'
    OR LOWER(CONCAT(name, ' ', slug)) LIKE '%kid%'
    OR LOWER(CONCAT(name, ' ', slug)) LIKE '%newborn%'
  THEN ELT(
    MOD(id - 1, 8) + 1,
    'https://media.aarong.com/media/catalog/category/jr-girls-sbc-puja-regular-17-09-2026-SM.png?width=640',
    'https://media.aarong.com/media/catalog/product/1/3/1330000000944.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://media.aarong.com/media/catalog/product/1/3/1330000000824.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://i.pinimg.com/1200x/60/72/00/6072005b0530d343d60ae3458bded161.jpg',
    'https://i.pinimg.com/1200x/c0/de/a9/c0dea9dd1e9704627225e9fdde9c82eb.jpg',
    'https://i.pinimg.com/736x/9a/41/3e/9a413edb8c5c7aa356a6d09c2c39e3ba.jpg',
    'https://media.aarong.com/media/catalog/category/jr-girls-sbc-puja-regular-17-09-2026-SM.png?width=640',
    'https://media.aarong.com/media/catalog/product/1/3/1330000000944.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640'
  )
  ELSE ELT(
    MOD(id - 1, 9) + 1,
    'https://i.pinimg.com/736x/66/41/97/6641971785ecab22a78dc53064e819ff.jpg',
    'https://media.aarong.com/media/catalog/product/2/7/2705260058701.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://i.pinimg.com/1200x/70/28/28/702828f30d49c326d8e59e00ff2f136b.jpg',
    'https://media.aarong.com/media/catalog/product/2/7/2703260021801.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://media.aarong.com/media/catalog/product/0/4/0410000114840.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://media.aarong.com/media/catalog/product/0/4/0410000119808.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://media.aarong.com/media/catalog/product/0/4/0410000118906.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://i.pinimg.com/1200x/70/28/28/702828f30d49c326d8e59e00ff2f136b.jpg',
    'https://media.aarong.com/media/catalog/product/0/4/0410000114840.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640'
  )
END;

UPDATE product_images pi
JOIN products p ON p.id = pi.product_id
JOIN categories c ON c.id = p.category_id
SET pi.image_url = CASE
  WHEN LOWER(CONCAT(c.name, ' ', c.slug)) LIKE '%baby%'
    OR LOWER(CONCAT(c.name, ' ', c.slug)) LIKE '%kid%'
    OR LOWER(CONCAT(c.name, ' ', c.slug)) LIKE '%newborn%'
  THEN ELT(
    MOD(p.id + pi.sort_order - 2, 8) + 1,
    'https://media.aarong.com/media/catalog/category/jr-girls-sbc-puja-regular-17-09-2026-SM.png?width=640',
    'https://media.aarong.com/media/catalog/product/1/3/1330000000944.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://media.aarong.com/media/catalog/product/1/3/1330000000824.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://i.pinimg.com/1200x/60/72/00/6072005b0530d343d60ae3458bded161.jpg',
    'https://i.pinimg.com/1200x/c0/de/a9/c0dea9dd1e9704627225e9fdde9c82eb.jpg',
    'https://i.pinimg.com/736x/9a/41/3e/9a413edb8c5c7aa356a6d09c2c39e3ba.jpg',
    'https://media.aarong.com/media/catalog/category/jr-girls-sbc-puja-regular-17-09-2026-SM.png?width=640',
    'https://media.aarong.com/media/catalog/product/1/3/1330000000944.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640'
  )
  ELSE ELT(
    MOD(p.id + pi.sort_order - 2, 9) + 1,
    'https://i.pinimg.com/736x/66/41/97/6641971785ecab22a78dc53064e819ff.jpg',
    'https://media.aarong.com/media/catalog/product/2/7/2705260058701.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://i.pinimg.com/1200x/70/28/28/702828f30d49c326d8e59e00ff2f136b.jpg',
    'https://media.aarong.com/media/catalog/product/2/7/2703260021801.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://media.aarong.com/media/catalog/product/0/4/0410000114840.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://media.aarong.com/media/catalog/product/0/4/0410000119808.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://media.aarong.com/media/catalog/product/0/4/0410000118906.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640',
    'https://i.pinimg.com/1200x/70/28/28/702828f30d49c326d8e59e00ff2f136b.jpg',
    'https://media.aarong.com/media/catalog/product/0/4/0410000114840.jpg?optimize=high&bg-color=255%2C255%2C255&fit=bounds&height=&width=640'
  )
END;
