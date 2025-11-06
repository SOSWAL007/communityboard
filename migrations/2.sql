
-- Update users table to support admin role and better structure
ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT 0;

-- Create funds table
CREATE TABLE funds (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  society_code TEXT NOT NULL,
  user_id INTEGER,
  amount REAL NOT NULL,
  payment_status TEXT CHECK(payment_status IN ('pending', 'confirmed', 'rejected')) DEFAULT 'pending',
  payment_type TEXT CHECK(payment_type IN ('contribution', 'maintenance', 'penalty')) DEFAULT 'contribution',
  usage_notes TEXT,
  admin_notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create business_ads table
CREATE TABLE business_ads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER NOT NULL,
  society_code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  contact_info TEXT,
  contact_phone TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create notifications table
CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  society_code TEXT NOT NULL,
  type TEXT CHECK(type IN ('fund', 'booking', 'ad', 'system', 'announcement')) NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT CHECK(status IN ('read', 'unread')) DEFAULT 'unread',
  related_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_funds_society_code ON funds(society_code);
CREATE INDEX idx_funds_user_id ON funds(user_id);
CREATE INDEX idx_business_ads_society_code ON business_ads(society_code);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_society_code ON notifications(society_code);
CREATE INDEX idx_notifications_status ON notifications(status);
