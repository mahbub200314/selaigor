-- Route each hero call-to-action to its corresponding live collection or guide page.
UPDATE hero_slides
SET button_link = '/shop?collection=women'
WHERE BINARY UPPER(button_text) = BINARY 'SHOP WOMEN';

UPDATE hero_slides
SET button_link = '/shop?collection=mother-child-matching'
WHERE BINARY UPPER(button_text) = BINARY 'SHOP KIDS';

UPDATE hero_slides
SET button_link = '/size-guide'
WHERE BINARY UPPER(button_text) = BINARY 'CUSTOMIZE YOUR FIT';
