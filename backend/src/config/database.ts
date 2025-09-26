import { Pool } from "pg";

export const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "tender_offer_demo",
  password: process.env.DB_PASSWORD || "password",
  port: parseInt(process.env.DB_PORT || "5432"),
});

// Database Schema SQL
export const createTables = `
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- 'admin', 'seller', 'buyer'
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    company VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS deals (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    launch_date DATE,
    close_date DATE,
    pricing_mechanism VARCHAR(50), -- 'fixed', 'nav_based', 'discount'
    price_per_share DECIMAL(10,2),
    token_supply_cap INTEGER,
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'active', 'closed', 'settled'
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS participants (
    id SERIAL PRIMARY KEY,
    deal_id INTEGER REFERENCES deals(id),
    user_id INTEGER REFERENCES users(id),
    participant_type VARCHAR(20) NOT NULL, -- 'seller', 'buyer'
    shares_offered INTEGER,
    shares_requested INTEGER,
    shares_allocated INTEGER,
    kyc_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    document_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'signed', 'rejected'
    payment_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'confirmed', 'failed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`;
