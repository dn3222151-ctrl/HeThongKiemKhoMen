-- ====================================================================
-- HỆ THỐNG QUẢN LÝ KHO & BAR - MÈN & CAFE PHAN ĐÌNH PHÙNG
-- SUPABASE POSTGRESQL SCHEMA (Chuẩn hóa toàn bộ bảng kiểm kê & audit)
-- ====================================================================

-- 1. BẬT EXTENSION UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. BẢNG TÀI KHOẢN VÀ PHÂN QUYỀN (system_users)
CREATE TABLE IF NOT EXISTS system_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'staff', -- 'admin', 'staff', 'manager'
    status VARCHAR(20) NOT NULL DEFAULT 'active', -- 'active', 'locked'
    can_manage_warehouse BOOLEAN NOT NULL DEFAULT true,
    can_manage_bar BOOLEAN NOT NULL DEFAULT true,
    can_manage_bakery_storage BOOLEAN NOT NULL DEFAULT true,
    can_manage_bakery_bar BOOLEAN NOT NULL DEFAULT true,
    can_manage_users BOOLEAN NOT NULL DEFAULT false,
    can_export_excel BOOLEAN NOT NULL DEFAULT true,
    can_delete_records BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. BẢNG KIỂM SỐ LƯỢNG HÀNG HÓA KHO TỔNG (warehouse_nvl)
CREATE TABLE IF NOT EXISTS warehouse_nvl (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_date DATE NOT NULL DEFAULT CURRENT_DATE,
    category VARCHAR(100) NOT NULL,
    name VARCHAR(200) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    opening_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    in_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    out_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    damaged NUMERIC(12, 2) NOT NULL DEFAULT 0,
    closing_stock NUMERIC(12, 2) GENERATED ALWAYS AS (opening_stock + in_stock - out_stock - damaged) STORED,
    notes TEXT,
    updated_by_name VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_warehouse_nvl UNIQUE (inventory_date, name)
);

-- 4. BẢNG KIỂM SỐ LƯỢNG HÀNG HÓA BAR (bar_nvl)
CREATE TABLE IF NOT EXISTS bar_nvl (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_date DATE NOT NULL DEFAULT CURRENT_DATE,
    category VARCHAR(100) NOT NULL,
    name VARCHAR(200) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    opening_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    in_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    out_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    transfer_out NUMERIC(12, 2) NOT NULL DEFAULT 0,  -- Điều chuyển
    damaged NUMERIC(12, 2) NOT NULL DEFAULT 0,
    closing_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,  -- Nhập liệu thủ công (không còn GENERATED)
    notes TEXT,
    updated_by_name VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_bar_nvl UNIQUE (inventory_date, name)
);

-- 5. BẢNG KIỂM SỐ LƯỢNG KHO BÁNH (bakery_storage)
CREATE TABLE IF NOT EXISTS bakery_storage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_date DATE NOT NULL DEFAULT CURRENT_DATE,
    category VARCHAR(100) NOT NULL DEFAULT 'Bánh',
    name VARCHAR(200) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    opening_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    in_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    out_cooler_l1 NUMERIC(12, 2) NOT NULL DEFAULT 0,
    out_cooler_l1_time VARCHAR(20),
    out_cooler_l2 NUMERIC(12, 2) NOT NULL DEFAULT 0,
    out_cooler_l2_time VARCHAR(20),
    damaged NUMERIC(12, 2) NOT NULL DEFAULT 0,
    closing_stock NUMERIC(12, 2) GENERATED ALWAYS AS (opening_stock + in_stock - out_cooler_l1 - out_cooler_l2 - damaged) STORED,
    notes TEXT,
    updated_by_name VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_bakery_storage UNIQUE (inventory_date, name)
);

-- 6. BẢNG KIỂM SỐ LƯỢNG BAR BÁNH (bakery_bar)
CREATE TABLE IF NOT EXISTS bakery_bar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inventory_date DATE NOT NULL DEFAULT CURRENT_DATE,
    category VARCHAR(100) NOT NULL DEFAULT 'Bánh',
    name VARCHAR(200) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    opening_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    in_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    sales_morning NUMERIC(12, 2) NOT NULL DEFAULT 0,
    sales_afternoon NUMERIC(12, 2) NOT NULL DEFAULT 0,
    damaged NUMERIC(12, 2) NOT NULL DEFAULT 0,
    closing_stock NUMERIC(12, 2) GENERATED ALWAYS AS (opening_stock + in_stock - sales_morning - sales_afternoon - damaged) STORED,
    notes TEXT,
    updated_by_name VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_bakery_bar UNIQUE (inventory_date, name)
);

-- 7. BẢNG NHẬT KÝ ĐĂNG NHẬP (login_logs)
CREATE TABLE IF NOT EXISTS login_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES system_users(id) ON DELETE SET NULL,
    username VARCHAR(50) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL, -- 'success', 'failed'
    device_info TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. BẢNG NHẬT KÝ THAO TÁC / AUDIT LOG (activity_logs)
CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES system_users(id) ON DELETE SET NULL,
    username VARCHAR(50) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'CREATE', 'UPDATE', 'DELETE', 'EXPORT_EXCEL', 'EXPORT_IMAGE'
    target_module VARCHAR(50) NOT NULL, -- 'warehouse_nvl', 'bar_nvl', 'bakery_storage', 'bakery_bar', 'user'
    target_name VARCHAR(200) NOT NULL,
    inventory_date DATE,
    details TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. TẠO INDEXES ĐỂ TRUY VẤN CỰC NHANH THEO NGÀY VÀ THÁNG
CREATE INDEX IF NOT EXISTS idx_warehouse_nvl_date ON warehouse_nvl(inventory_date);
CREATE INDEX IF NOT EXISTS idx_bar_nvl_date ON bar_nvl(inventory_date);
CREATE INDEX IF NOT EXISTS idx_bakery_storage_date ON bakery_storage(inventory_date);
CREATE INDEX IF NOT EXISTS idx_bakery_bar_date ON bakery_bar(inventory_date);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_logs_created ON login_logs(created_at DESC);

-- 10. KHỞI TẠO TÀI KHOẢN QUẢN TRỊ VIÊN & NHÂN VIÊN MẪU
INSERT INTO system_users (
    username,
    full_name,
    password_hash,
    role,
    status,
    can_manage_warehouse,
    can_manage_bar,
    can_manage_bakery_storage,
    can_manage_bakery_bar,
    can_manage_users,
    can_export_excel,
    can_delete_records
) VALUES 
(
    'admin',
    'Quản Trị Viên Hệ Thống',
    'admin123',
    'admin',
    'active',
    true,
    true,
    true,
    true,
    true,
    true,
    true
),
(
    'nhanvien',
    'Nhân Viên Quán Mèn',
    '123456',
    'staff',
    'active',
    true,
    true,
    true,
    true,
    false,
    true,
    false
)
ON CONFLICT (username) DO NOTHING;

-- 11. BẬT ROW LEVEL SECURITY (RLS) & POLICY CHO PHÉP ĐỌC/GHI VỚI ANON KEY
ALTER TABLE system_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_nvl ENABLE ROW LEVEL SECURITY;
ALTER TABLE bar_nvl ENABLE ROW LEVEL SECURITY;
ALTER TABLE bakery_storage ENABLE ROW LEVEL SECURITY;
ALTER TABLE bakery_bar ENABLE ROW LEVEL SECURITY;
ALTER TABLE login_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public full access system_users" ON system_users;
CREATE POLICY "Allow public full access system_users" ON system_users FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public full access warehouse_nvl" ON warehouse_nvl;
CREATE POLICY "Allow public full access warehouse_nvl" ON warehouse_nvl FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public full access bar_nvl" ON bar_nvl;
CREATE POLICY "Allow public full access bar_nvl" ON bar_nvl FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public full access bakery_storage" ON bakery_storage;
CREATE POLICY "Allow public full access bakery_storage" ON bakery_storage FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public full access bakery_bar" ON bakery_bar;
CREATE POLICY "Allow public full access bakery_bar" ON bakery_bar FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public full access login_logs" ON login_logs;
CREATE POLICY "Allow public full access login_logs" ON login_logs FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public full access activity_logs" ON activity_logs;
CREATE POLICY "Allow public full access activity_logs" ON activity_logs FOR ALL USING (true) WITH CHECK (true);
