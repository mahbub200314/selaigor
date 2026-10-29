ALTER TABLE products
  ADD COLUMN garment_type ENUM('top', 'bottom', 'one_piece', 'set', 'other') NOT NULL DEFAULT 'other' AFTER delivery_information;

UPDATE products p
JOIN categories c ON c.id = p.category_id
SET p.garment_type = CASE
  WHEN LOWER(CONCAT(c.name, ' ', p.title)) REGEXP '(^|[^a-z])(set|co-?ord|three[- ]?piece|salwar kameez|shalwar kameez|matching)([^a-z]|$)' THEN 'set'
  WHEN LOWER(CONCAT(c.name, ' ', p.title)) REGEXP '(^|[^a-z])(pant|pants|trouser|trousers|jeans|legging|leggings|pajama|pajamas|bottom|bottoms|salwar)([^a-z]|$)' THEN 'bottom'
  WHEN LOWER(CONCAT(c.name, ' ', p.title)) REGEXP '(^|[^a-z])(dress|dresses|frock|frocks|gown|gowns|saree|sarees|one[- ]?piece)([^a-z]|$)' THEN 'one_piece'
  WHEN LOWER(CONCAT(c.name, ' ', p.title)) REGEXP '(^|[^a-z])(top|tops|shirt|shirts|blouse|blouses|kurti|kurtis|kameez|panjabi|panjabis|jacket|jackets|outerwear)([^a-z]|$)' THEN 'top'
  ELSE 'other'
END;
