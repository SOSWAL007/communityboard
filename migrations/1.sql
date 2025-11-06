
-- Users table for society-specific user data
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mocha_user_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  house_number TEXT,
  role TEXT CHECK(role IN ('tenant', 'owner')),
  society_code TEXT,
  is_active BOOLEAN DEFAULT 1,
  profile_picture TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Society settings table
CREATE TABLE society_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  society_code TEXT NOT NULL UNIQUE,
  society_name TEXT NOT NULL,
  society_logo TEXT,
  background_image TEXT,
  background_blur INTEGER DEFAULT 5,
  background_dim INTEGER DEFAULT 30,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Notices table
CREATE TABLE notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_urgent BOOLEAN DEFAULT 0,
  attachments TEXT,
  author_id INTEGER,
  society_code TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Complaints table
CREATE TABLE complaints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT CHECK(status IN ('pending', 'in_progress', 'resolved')) DEFAULT 'pending',
  upvotes INTEGER DEFAULT 0,
  author_id INTEGER,
  society_code TEXT NOT NULL,
  images TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Complaint votes table
CREATE TABLE complaint_votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  complaint_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  vote_type TEXT CHECK(vote_type IN ('up', 'down')) DEFAULT 'up',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Emergency contacts table
CREATE TABLE emergency_contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_type TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  rating REAL DEFAULT 0,
  society_code TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Marketplace items table
CREATE TABLE marketplace_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  category TEXT,
  images TEXT,
  seller_id INTEGER NOT NULL,
  society_code TEXT NOT NULL,
  is_sold BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Hall bookings table
CREATE TABLE hall_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  purpose TEXT NOT NULL,
  guest_count INTEGER,
  status TEXT CHECK(status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  booker_id INTEGER NOT NULL,
  society_code TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_mocha_user_id ON users(mocha_user_id);
CREATE INDEX idx_users_society_code ON users(society_code);
CREATE INDEX idx_notices_society_code ON notices(society_code);
CREATE INDEX idx_complaints_society_code ON complaints(society_code);
CREATE INDEX idx_emergency_contacts_society_code ON emergency_contacts(society_code);
CREATE INDEX idx_marketplace_items_society_code ON marketplace_items(society_code);
CREATE INDEX idx_hall_bookings_society_code ON hall_bookings(society_code);
CREATE INDEX idx_complaint_votes_complaint_id ON complaint_votes(complaint_id);
