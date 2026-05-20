-- Optional manual schema reference.
-- This file is safe to run because it creates missing tables only.
-- The backend does NOT run this file automatically.

CREATE TABLE IF NOT EXISTS users (
  user_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  role_id INT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  token VARCHAR(700) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS equity_users (
  investor_id VARCHAR(20) PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  pan_number VARCHAR(10) NOT NULL,
  demat_account VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS equity_market_prices (
  stock_symbol VARCHAR(20) PRIMARY KEY,
  company_name VARCHAR(100) NOT NULL,
  current_price NUMERIC(12, 2) NOT NULL,
  day_change_percent NUMERIC(8, 4) NOT NULL,
  exchange VARCHAR(10) NOT NULL DEFAULT 'NSE',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS equity_holdings (
  id SERIAL PRIMARY KEY,
  investor_id VARCHAR(20) NOT NULL REFERENCES equity_users(investor_id),
  stock_symbol VARCHAR(20) NOT NULL,
  quantity NUMERIC(12, 2) NOT NULL,
  avg_buy_price NUMERIC(12, 2) NOT NULL,
  current_market_price NUMERIC(12, 2) NOT NULL,
  exchange VARCHAR(10) NOT NULL DEFAULT 'NSE',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS equity_transactions (
  id SERIAL PRIMARY KEY,
  investor_id VARCHAR(20) NOT NULL REFERENCES equity_users(investor_id),
  stock_symbol VARCHAR(20) NOT NULL,
  transaction_type VARCHAR(10) NOT NULL,
  quantity NUMERIC(12, 2) NOT NULL,
  price NUMERIC(12, 2) NOT NULL,
  exchange VARCHAR(10) NOT NULL DEFAULT 'NSE',
  realized_gain NUMERIC(12, 2),
  executed_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS equity_watchlist (
  id SERIAL PRIMARY KEY,
  investor_id VARCHAR(20) NOT NULL REFERENCES equity_users(investor_id),
  stock_symbol VARCHAR(20) NOT NULL,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (investor_id, stock_symbol)
);

CREATE TABLE IF NOT EXISTS equity_refresh_tokens (
  id SERIAL PRIMARY KEY,
  investor_id VARCHAR(20) NOT NULL REFERENCES equity_users(investor_id),
  token VARCHAR(500) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mf_customers (
  customer_ref VARCHAR(20) PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  pan_number VARCHAR(10) NOT NULL,
  folio_number VARCHAR(30) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mf_schemes (
  scheme_code VARCHAR(20) PRIMARY KEY,
  scheme_name VARCHAR(150) NOT NULL,
  amc_name VARCHAR(100) NOT NULL,
  fund_category VARCHAR(50) NOT NULL,
  risk_category VARCHAR(30) NOT NULL,
  nav_value NUMERIC(12, 4) NOT NULL,
  nav_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS mf_customer_funds (
  id SERIAL PRIMARY KEY,
  customer_ref VARCHAR(20) NOT NULL REFERENCES mf_customers(customer_ref),
  scheme_code VARCHAR(20) NOT NULL REFERENCES mf_schemes(scheme_code),
  units NUMERIC(14, 4) NOT NULL,
  invested_amount NUMERIC(14, 2) NOT NULL,
  current_value NUMERIC(14, 2) NOT NULL,
  investment_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS mf_sips (
  id SERIAL PRIMARY KEY,
  customer_ref VARCHAR(20) NOT NULL REFERENCES mf_customers(customer_ref),
  scheme_code VARCHAR(20) NOT NULL REFERENCES mf_schemes(scheme_code),
  sip_amount NUMERIC(12, 2) NOT NULL,
  sip_status VARCHAR(20) NOT NULL,
  start_date DATE NOT NULL,
  next_due_date DATE
);

CREATE TABLE IF NOT EXISTS mf_transactions (
  id SERIAL PRIMARY KEY,
  customer_ref VARCHAR(20) NOT NULL REFERENCES mf_customers(customer_ref),
  scheme_code VARCHAR(20) NOT NULL REFERENCES mf_schemes(scheme_code),
  transaction_type VARCHAR(20) NOT NULL,
  amount NUMERIC(14, 2) NOT NULL,
  units NUMERIC(14, 4),
  redemption_status VARCHAR(30),
  executed_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS unified_investors (
  id SERIAL PRIMARY KEY,
  unified_investor_id VARCHAR(30) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  pan_number VARCHAR(20) UNIQUE,
  email VARCHAR(100),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS investor_identity_mapping (
  id SERIAL PRIMARY KEY,
  unified_investor_id VARCHAR(30) NOT NULL UNIQUE REFERENCES unified_investors(unified_investor_id) ON DELETE CASCADE,
  equity_investor_id VARCHAR(30),
  mf_customer_id VARCHAR(30),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS real_estate_properties (
  id SERIAL PRIMARY KEY,
  unified_investor_id VARCHAR(30) NOT NULL REFERENCES unified_investors(unified_investor_id) ON DELETE CASCADE,
  property_name VARCHAR(100) NOT NULL,
  property_type VARCHAR(50),
  address TEXT,
  city VARCHAR(50),
  state VARCHAR(50),
  country VARCHAR(50),
  purchase_price NUMERIC(15, 2),
  current_market_value NUMERIC(15, 2),
  purchase_date DATE,
  ownership_percentage NUMERIC(5, 2) DEFAULT 100,
  monthly_rental_income NUMERIC(15, 2) DEFAULT 0,
  status VARCHAR(30) DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS property_valuation_history (
  id SERIAL PRIMARY KEY,
  property_id INT REFERENCES real_estate_properties(id) ON DELETE CASCADE,
  valuation_amount NUMERIC(15, 2) NOT NULL,
  valuation_date DATE NOT NULL,
  valuation_source VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rental_income_transactions (
  id SERIAL PRIMARY KEY,
  property_id INT REFERENCES real_estate_properties(id) ON DELETE CASCADE,
  amount NUMERIC(15, 2) NOT NULL,
  received_date DATE NOT NULL,
  payment_status VARCHAR(20) DEFAULT 'RECEIVED',
  tenant_name VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS real_estate_expenses (
  id SERIAL PRIMARY KEY,
  property_id INT REFERENCES real_estate_properties(id) ON DELETE CASCADE,
  expense_type VARCHAR(50),
  amount NUMERIC(15, 2),
  expense_date DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(user_id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(100),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
