-- 002: Contact name shown with the contact email on the More Info page.
-- Additive; blank means the page says "please email us at ...".

ALTER TABLE settings ADD COLUMN contact_name text NOT NULL DEFAULT '';
UPDATE settings SET contact_name = 'Brian Young' WHERE id = 1;
