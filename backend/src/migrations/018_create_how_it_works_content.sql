CREATE TABLE IF NOT EXISTS how_it_works_content (
  id TINYINT NOT NULL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description VARCHAR(1000) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS how_it_works_steps (
  step_number TINYINT NOT NULL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description VARCHAR(1000) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO how_it_works_content (id, title, description)
VALUES (
  1,
  'How Selaigor Works',
  'From choosing a design to receiving your finished outfit, we guide you through every step.'
);

INSERT IGNORE INTO how_it_works_steps (step_number, title, description)
VALUES
  (1, 'Choose Your Design', 'Explore the collection and choose the outfit you would love us to make.'),
  (2, 'Select Your Size', 'Pick a standard size or choose custom measurement when it is available.'),
  (3, 'Give Your Measurements', 'Share the measurements needed for a comfortable, personal fit.'),
  (4, 'We Stitch Your Outfit', 'Our team carefully stitches your chosen design and prepares it for delivery.'),
  (5, 'Delivered To Your Door', 'Your finished outfit is delivered to your door, ready to wear.');
