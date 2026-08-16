-- ============================================================================
-- Migration: 002_commerce_pricing_inventory.sql
-- Description: Authoritative Product Pricing & Inventory Ledger (Strict Phase 4 Scope)
-- ============================================================================

-- 1. PRODUCT PRICES TABLE (PostgreSQL SSoT for authoritative pricing per sellable variant SKU)
CREATE TABLE IF NOT EXISTS product_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_mongo_id VARCHAR(50) NOT NULL,
    variant_sku VARCHAR(100) UNIQUE NOT NULL,
    variant_name VARCHAR(150),
    price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
    compare_at_price DECIMAL(12, 2) CHECK (compare_at_price IS NULL OR compare_at_price >= 0),
    currency VARCHAR(10) DEFAULT 'USD',
    is_base BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_product_prices_mongo_id ON product_prices(product_mongo_id);
CREATE INDEX IF NOT EXISTS idx_product_prices_sku ON product_prices(variant_sku);
CREATE INDEX IF NOT EXISTS idx_product_prices_active ON product_prices(is_active);

-- 2. INVENTORY TABLE (PostgreSQL SSoT for exact sellable stock quantities per SKU)
CREATE TABLE IF NOT EXISTS inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_mongo_id VARCHAR(50) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    quantity_available INT NOT NULL DEFAULT 0 CHECK (quantity_available >= 0),
    quantity_reserved INT NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0),
    reorder_threshold INT DEFAULT 10,
    unit_cost DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_inventory_reserved_bounds CHECK (quantity_reserved <= quantity_available + quantity_reserved)
);

CREATE INDEX IF NOT EXISTS idx_inventory_sku ON inventory(sku);
CREATE INDEX IF NOT EXISTS idx_inventory_product_mongo_id ON inventory(product_mongo_id);
