-- ============================================================================
-- Migration: 003_orders_and_checkout.sql
-- Description: Authoritative Orders, Historical Order Item Snapshots & Fulfillment Ledger
-- ============================================================================

-- 1. ORDERS TABLE (PostgreSQL SSoT for finalized customer purchases)
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(64) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    guest_email VARCHAR(255),
    status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED')),
    currency VARCHAR(10) DEFAULT 'USD',
    subtotal DECIMAL(12, 2) NOT NULL CHECK (subtotal >= 0),
    shipping_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (shipping_fee >= 0),
    tax_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (tax_amount >= 0),
    discount_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00 CHECK (discount_amount >= 0),
    total DECIMAL(12, 2) NOT NULL CHECK (total >= 0),
    shipping_address JSONB NOT NULL,
    billing_address JSONB,
    payment_method VARCHAR(50) DEFAULT 'CARD',
    payment_status VARCHAR(50) DEFAULT 'PAID' CHECK (payment_status IN ('PENDING', 'PAID', 'FAILED', 'REFUNDED')),
    delivery_method VARCHAR(50) DEFAULT 'STANDARD',
    tracking_number VARCHAR(100),
    carrier VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- 2. ORDER ITEMS TABLE (Immutable Historical Snapshot of purchased items)
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_mongo_id VARCHAR(50) NOT NULL,
    variant_sku VARCHAR(100) NOT NULL,
    product_title VARCHAR(255) NOT NULL,
    variant_name VARCHAR(150),
    product_image VARCHAR(500),
    product_slug VARCHAR(150),
    unit_price DECIMAL(12, 2) NOT NULL CHECK (unit_price >= 0),
    quantity INT NOT NULL CHECK (quantity > 0),
    line_total DECIMAL(12, 2) NOT NULL CHECK (line_total >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant_sku ON order_items(variant_sku);
CREATE INDEX IF NOT EXISTS idx_order_items_product_mongo_id ON order_items(product_mongo_id);
