-- 创建产品表
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model VARCHAR(255) NOT NULL,
    usd_price DECIMAL(10,2) NOT NULL,
    min_quantity INTEGER NOT NULL,
    package_unit VARCHAR(50) NOT NULL,
    description TEXT,
    major_customer_price DECIMAL(10,2) NOT NULL,
    agent_price DECIMAL(10,2) NOT NULL,
    control_price DECIMAL(10,2) NOT NULL,
    list_price DECIMAL(10,2) NOT NULL,
    year VARCHAR(4) NOT NULL CHECK (year IN ('2025', '2026')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_products_model ON products(model);
CREATE INDEX idx_products_year ON products(year);
CREATE INDEX idx_products_model_year ON products(model, year);

-- 权限设置
GRANT SELECT ON products TO anon;
GRANT ALL PRIVILEGES ON products TO authenticated;