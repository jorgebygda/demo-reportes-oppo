-- Add variant column to stock/sales tables
ALTER TABLE current_stock ADD COLUMN IF NOT EXISTS variant TEXT DEFAULT NULL;
ALTER TABLE report_sales ADD COLUMN IF NOT EXISTS variant TEXT DEFAULT NULL;
ALTER TABLE report_stock ADD COLUMN IF NOT EXISTS variant TEXT DEFAULT NULL;

-- Update primary key for current_stock to include variant
ALTER TABLE current_stock DROP CONSTRAINT IF EXISTS current_stock_pkey;
ALTER TABLE current_stock ADD PRIMARY KEY (product_id, COALESCE(variant, ''));

-- Insert new IoT products
INSERT INTO products (id, name, unit, category) VALUES
  ('p27', 'OPPO Watch S', 'unidad', 'IoT'),
  ('p28', 'OPPO Watch X3', 'unidad', 'IoT')
ON CONFLICT (id) DO NOTHING;
