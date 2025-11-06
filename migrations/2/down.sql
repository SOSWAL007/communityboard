
-- Remove indexes
DROP INDEX idx_notifications_status;
DROP INDEX idx_notifications_society_code;
DROP INDEX idx_notifications_user_id;
DROP INDEX idx_business_ads_society_code;
DROP INDEX idx_funds_user_id;
DROP INDEX idx_funds_society_code;

-- Drop tables
DROP TABLE notifications;
DROP TABLE business_ads;
DROP TABLE funds;

-- Remove admin column from users
ALTER TABLE users DROP COLUMN is_admin;
