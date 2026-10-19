ALTER TABLE categories
  ADD COLUMN main_category ENUM('women', 'kids') NOT NULL DEFAULT 'women' AFTER slug;

UPDATE categories
SET main_category = 'kids'
WHERE LOWER(CONCAT(name, ' ', slug)) REGEXP '(^|[^a-z])(kid|kids|baby|babies|newborn|child|children|toddler|boy|boys|girl|girls)([^a-z]|$)';

CREATE INDEX idx_categories_main_category ON categories (main_category);
