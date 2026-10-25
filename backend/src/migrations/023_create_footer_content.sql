CREATE TABLE IF NOT EXISTS footer_content (
  id TINYINT NOT NULL PRIMARY KEY,
  link_sections JSON NOT NULL,
  social_links JSON NOT NULL,
  bottom_links JSON NOT NULL,
  copyright_text VARCHAR(255) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO footer_content (
  id,
  link_sections,
  social_links,
  bottom_links,
  copyright_text
)
VALUES (
  1,
  '[{"title":"SHOP","links":[{"label":"Women''s Collection","href":"/shop?collection=women"},{"label":"Kids'' Collection","href":"/shop?collection=kids"},{"label":"New Arrivals","href":"/shop?collection=new-arrivals"},{"label":"Best Sellers","href":"/shop?collection=best-sellers"}]},{"title":"CUSTOMER CARE","links":[{"label":"Contact Us","href":"/contact"},{"label":"FAQs","href":"/faq"},{"label":"Shipping & Delivery","href":"/shipping"},{"label":"Returns & Exchanges","href":"/returns"},{"label":"Track Your Order","href":"/track-order"}]},{"title":"ABOUT SELAIGOR","links":[{"label":"Our Story","href":"/about"},{"label":"Our Collections","href":"/collections"},{"label":"Privacy Policy","href":"/privacy-policy"},{"label":"Terms & Conditions","href":"/terms"}]}]',
  '[{"label":"Facebook","href":"https://facebook.com/"},{"label":"Instagram","href":"https://instagram.com/"},{"label":"Pinterest","href":"https://pinterest.com/"}]',
  '[{"label":"Privacy","href":"/privacy-policy"},{"label":"Terms","href":"/terms"}]',
  '© 2026 SELAIGOR. All rights reserved.'
);
