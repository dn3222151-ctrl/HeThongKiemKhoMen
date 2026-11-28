import { User, WarehouseNVLItem, BarNVLItem, BakeryStorageItem, BakeryBarItem, LoginLog, ActivityLog } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'u-1',
    username: 'admin',
    full_name: 'Quản Trị Viên (Admin)',
    password_hash: 'admin123',
    role: 'admin',
    status: 'active',
    can_manage_warehouse: true,
    can_manage_bar: true,
    can_manage_bakery_storage: true,
    can_manage_bakery_bar: true,
    can_manage_users: true,
    can_export_excel: true,
    can_delete_records: true,
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    id: 'u-2',
    username: 'nhanvien',
    full_name: 'Nhân Viên Mèn & Cafe',
    password_hash: '123456',
    role: 'staff',
    status: 'active',
    can_manage_warehouse: true,
    can_manage_bar: true,
    can_manage_bakery_storage: true,
    can_manage_bakery_bar: true,
    can_manage_users: false,
    can_export_excel: true,
    can_delete_records: false, // Nhân viên không được quyền xóa hàng hóa
    created_at: '2026-01-10T09:00:00Z',
  },
];

export const getTodayDateString = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getPreviousDateString = (dateStr: string): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - 1);
  const yr = date.getFullYear();
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const da = String(date.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${da}`;
};

// ===================================================================
// DANH MỤC GỐC MẶC ĐỊNH THEO ẢNH CHỤP CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG
// ===================================================================

export interface MasterCatalogItem {
  category: string;
  name: string;
  unit: string;
  defaultOpening?: number;
}

// 1. Quầy Bar (Từ ảnh thực tế: "CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - TỒN QUẦY BAR")
export const MASTER_BAR_NVL: MasterCatalogItem[] = [
  // CÀ PHÊ
  { category: 'CÀ PHÊ', name: 'Cà phê hạt pha máy (1kg/túi)', unit: 'kg', defaultOpening: 1 },
  { category: 'CÀ PHÊ', name: 'Cà phê bột pha phin (1kg/túi)', unit: 'kg', defaultOpening: 608 },

  // TRÀ
  { category: 'TRÀ', name: 'Shan Lài (1kg/túi)', unit: 'kg', defaultOpening: 1 },
  { category: 'TRÀ', name: 'Shan Hồng Trà Mật (1kg/túi)', unit: 'kg', defaultOpening: 1 },
  { category: 'TRÀ', name: 'Shan Oolong Khói (1kg/túi)', unit: 'kg', defaultOpening: 520 },
  { category: 'TRÀ', name: 'Shan Oolong Đậm Vị TRÀ HOA QUẢ (1kg/túi)', unit: 'kg', defaultOpening: 1 },
  { category: 'TRÀ', name: 'Hoa Atiso (1kg/túi)', unit: 'kg', defaultOpening: 90 },
  { category: 'TRÀ', name: 'Trà Camelia (500g/túi)', unit: 'kg', defaultOpening: 2 },
  { category: 'TRÀ', name: 'Trà gạo rang (500g/túi)', unit: 'kg', defaultOpening: 90 },
  { category: 'TRÀ', name: 'Trà sâm dứa (1000g/gói)', unit: 'kg', defaultOpening: 2 },
  { category: 'TRÀ', name: 'Trà ô long đậm vị TRÀ SỮA (1000g/gói)', unit: 'kg', defaultOpening: 8 },

  // BỘT
  { category: 'BỘT', name: 'Bột thạch CON CÁ (12g/hộp)', unit: 'hộp', defaultOpening: 2 },
  { category: 'BỘT', name: 'Bột Matcha Nhật (1KG/túi)', unit: 'kg', defaultOpening: 1 },
  { category: 'BỘT', name: 'Bột Phong Lan (1kg/túi)', unit: 'kg', defaultOpening: 1 },
  { category: 'BỘT', name: 'Bột sữa Frima (25kg/bao)', unit: 'kg', defaultOpening: 10 },
  { category: 'BỘT', name: 'Bột Cacao (700g/túi)', unit: 'kg', defaultOpening: 2 },
  { category: 'BỘT', name: 'Bột cheese (1KG/TÚI)', unit: 'kg', defaultOpening: 802 },
  { category: 'BỘT', name: 'Đường kính trắng (1kg/túi)', unit: 'kg', defaultOpening: 3 },
  { category: 'BỘT', name: 'Muối hồng Vipep (200g/hộp)', unit: 'gram', defaultOpening: 4 },

  // SỮA
  { category: 'SỮA', name: 'Sữa đặc Ngôi sao Phương Nam (1,284kg/hộp)', unit: 'Hộp', defaultOpening: 25 },
  { category: 'SỮA', name: 'Nước cốt dừa Vico Rich (330ml/hộp) (24 hộp/thùng)', unit: 'Hộp', defaultOpening: 16 },
  { category: 'SỮA', name: 'Sữa Tươi thanh trùng (950ml/hộp)', unit: 'Hộp', defaultOpening: 13 },
  { category: 'SỮA', name: 'Rich Lùn (450ml/hộp)', unit: 'Hộp', defaultOpening: 21 },
  { category: 'SỮA', name: 'Whipping Cream (1 lít/hộp)', unit: 'Hộp', defaultOpening: 0 },
  { category: 'SỮA', name: 'Đường nước 25kg/thùng', unit: 'kg', defaultOpening: 1 },

  // SYRUP & MỨT
  { category: 'SYRUP', name: 'Syrup đào - TORANIN (750ml/chai)', unit: 'chai', defaultOpening: 2 },
  { category: 'SYRUP', name: 'Syrup Vải - MONIN (700ml/chai)', unit: 'chai', defaultOpening: 1 },
  { category: 'SYRUP', name: 'Nước cốt Vải - SUNUP (850ml/chai)', unit: 'chai', defaultOpening: 2 },
  { category: 'SYRUP', name: 'Cốt chanh dây - GOLDEN FARM (800ml/chai)', unit: 'chai', defaultOpening: 5 },
  { category: 'SYRUP', name: 'Cốt xoài - SUNUP (850ml/chai)', unit: 'chai', defaultOpening: 2 },
  { category: 'SYRUP', name: 'Siro mơ má đào (1L /chai)', unit: 'chai', defaultOpening: 3 },
  { category: 'SYRUP', name: 'Mứt mơ đào', unit: 'hộp', defaultOpening: 2 },
  { category: 'SYRUP', name: 'Mứt bưởi', unit: 'hộp', defaultOpening: 1 },
  { category: 'SYRUP', name: 'Mứt mận', unit: 'hộp', defaultOpening: 2 },
  { category: 'SYRUP', name: 'Mứt vị hoa nhài', unit: 'hộp', defaultOpening: 2 },

  // ĐỒ KHÔ, TOPPING
  { category: 'ĐỒ KHÔ, TOPPING', name: 'Hạt điều vụn', unit: 'kg', defaultOpening: 2 },
  { category: 'ĐỒ KHÔ, TOPPING', name: 'Hạt sen', unit: 'hộp', defaultOpening: 2 },
  { category: 'ĐỒ KHÔ, TOPPING', name: 'Vụn Dừa', unit: 'kg', defaultOpening: 1 },
  { category: 'ĐỒ KHÔ, TOPPING', name: 'Hạt nổ củ năng', unit: 'hộp', defaultOpening: 1 },
  { category: 'ĐỒ KHÔ, TOPPING', name: 'Trân châu ô long (500g/túi)', unit: 'kg', defaultOpening: 0 },
  { category: 'ĐỒ KHÔ, TOPPING', name: 'Trân châu gạo rang (nếp nương) (500g/túi)', unit: 'kg', defaultOpening: 2 },
  { category: 'ĐỒ KHÔ, TOPPING', name: 'Yến mạch', unit: 'kg', defaultOpening: 1 },
  { category: 'ĐỒ KHÔ, TOPPING', name: 'Phô mai', unit: 'hộp', defaultOpening: 3 },
];

// 2. Kho Tổng NVL (Danh mục tương ứng của kho nguyên vật liệu trung tâm)
export const MASTER_WAREHOUSE_NVL: MasterCatalogItem[] = MASTER_BAR_NVL.map(item => ({
  ...item,
  defaultOpening: (item.defaultOpening || 0) * 3 + 5, // Tồn kho tổng thường lớn hơn quầy bar
}));

// 3. Kho Bánh (Từ ảnh scan: "CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - TỒN KHO")
export const MASTER_BAKERY_STORAGE: MasterCatalogItem[] = [
  { category: 'Bánh Lạnh', name: 'Brownies chocolate tam giác', unit: 'Cái', defaultOpening: 20 },
  { category: 'Bánh Lạnh', name: 'Tiramisu tam giác', unit: 'Cái', defaultOpening: 20 },
  { category: 'Bánh Lạnh', name: 'Passion chanh leo tam giác', unit: 'Cái', defaultOpening: 24 },
  { category: 'Bánh Lạnh', name: 'Red Velvet bạt', unit: 'Cái', defaultOpening: 13 },
  { category: 'Bánh Lạnh', name: 'Black Forest tam giác', unit: 'Cái', defaultOpening: 24 },
  { category: 'Bánh Lạnh', name: 'Matcha Creamy tam giác', unit: 'Cái', defaultOpening: 21 },
  { category: 'Bánh Nướng', name: 'Bánh chuối tam giác', unit: 'Cái', defaultOpening: 0 },
  { category: 'Bánh Phô Mai', name: 'Burnt cheese', unit: 'Cái', defaultOpening: 18 },
  { category: 'Bánh Nướng', name: 'Canelé', unit: 'Cái', defaultOpening: 0 },
  { category: 'Bánh Nướng', name: 'Tart trứng bắp', unit: 'Cái', defaultOpening: 0 },
  { category: 'Bánh Nướng', name: 'Sừng bò hạnh nhân', unit: 'Cái', defaultOpening: 24 },
  { category: 'Bánh Nướng', name: 'Sừng bò kim sa', unit: 'Cái', defaultOpening: 29 },
];

// 4. Bar Bánh (Từ ảnh scan: "CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - BAR BÁNH")
export const MASTER_BAKERY_BAR: MasterCatalogItem[] = [
  { category: 'Bánh Lạnh', name: 'Brownies chocolate tam giác', unit: 'Cái', defaultOpening: 2 },
  { category: 'Bánh Lạnh', name: 'Tiramisu tam giác', unit: 'Cái', defaultOpening: 4 },
  { category: 'Bánh Lạnh', name: 'Passion chanh leo tam giác', unit: 'Cái', defaultOpening: 0 },
  { category: 'Bánh Lạnh', name: 'Red Velvet bạt', unit: 'Cái', defaultOpening: 4 },
  { category: 'Bánh Lạnh', name: 'Black Forest tam giác', unit: 'Cái', defaultOpening: 0 },
  { category: 'Bánh Lạnh', name: 'Matcha Creamy tam giác', unit: 'Cái', defaultOpening: 4 },
  { category: 'Bánh Nướng', name: 'Bánh chuối tam giác', unit: 'Cái', defaultOpening: 0 },
  { category: 'Bánh Phô Mai', name: 'Burnt cheese', unit: 'Cái', defaultOpening: 2 },
  { category: 'Bánh Nướng', name: 'Canelé', unit: 'Cái', defaultOpening: 0 },
  { category: 'Bánh Nướng', name: 'Tart trứng bắp', unit: 'Cái', defaultOpening: 0 },
  { category: 'Bánh Nướng', name: 'Sừng bò hạnh nhân', unit: 'Cái', defaultOpening: 2 },
  { category: 'Bánh Nướng', name: 'Sừng bò kim sa', unit: 'Cái', defaultOpening: 4 },
];

// Seed generator for Bar NVL from image numbers
export const getSampleBarNVL = (date: string): BarNVLItem[] => {
  return MASTER_BAR_NVL.map((m, idx) => {
    let inStock = 0;
    let outStock = 0;
    // Điền số mẫu khớp với ảnh scan thực tế của quán Mèn
    if (m.name.includes('Trà gạo rang')) { inStock = 2; }
    if (m.name.includes('Sữa Tươi thanh trùng')) { inStock = 12; outStock = 6; }
    if (m.name.includes('Whipping Cream')) { inStock = 4; outStock = 2; }
    if (m.name.includes('Yến mạch')) { inStock = 3; }

    const open = m.defaultOpening || 0;
    const close = open + inStock - outStock;

    return {
      id: `bar-${idx}-${date}`,
      inventory_date: date,
      category: m.category,
      name: m.name,
      unit: m.unit,
      opening_stock: open,
      in_stock: inStock,
      out_stock: outStock,
      closing_stock: close,
      notes: '',
      updated_by_name: 'Nhân Viên Mèn & Cafe',
    };
  });
};

// Seed generator for Warehouse NVL
export const getSampleWarehouseNVL = (date: string): WarehouseNVLItem[] => {
  return MASTER_WAREHOUSE_NVL.map((m, idx) => {
    const open = m.defaultOpening || 0;
    const inStock = idx % 3 === 0 ? 5 : 0;
    const outStock = idx % 2 === 0 ? 2 : 0;
    const close = open + inStock - outStock;

    return {
      id: `wnvl-${idx}-${date}`,
      inventory_date: date,
      category: m.category,
      name: m.name,
      unit: m.unit,
      opening_stock: open,
      in_stock: inStock,
      out_stock: outStock,
      closing_stock: close,
      notes: '',
      updated_by_name: 'Nhân Viên Mèn & Cafe',
    };
  });
};

// Seed generator for Kho Bánh matching Photo 2
export const getSampleBakeryStorage = (date: string): BakeryStorageItem[] => {
  return MASTER_BAKERY_STORAGE.map((m, idx) => {
    let outL1 = 0;
    let outL1Time = '';
    let outL2 = 0;
    let outL2Time = '';

    // Khớp số liệu từ ảnh scan "TỒN KHO"
    if (m.name.includes('Brownies')) { outL1 = 2; outL1Time = '08:30'; }
    if (m.name.includes('Tiramisu')) { outL1 = 4; outL1Time = '08:30'; }
    if (m.name.includes('Passion')) { outL1 = 4; outL1Time = '09:00'; }
    if (m.name.includes('Black Forest')) { outL1 = 4; outL1Time = '08:45'; }
    if (m.name.includes('Burnt cheese')) { outL1 = 4; outL1Time = '09:30'; }
    if (m.name.includes('Sừng bò hạnh nhân')) { outL1 = 4; outL1Time = '08:30'; }

    const open = m.defaultOpening || 0;
    const close = open - outL1 - outL2;

    return {
      id: `bks-${idx}-${date}`,
      inventory_date: date,
      category: m.category,
      name: m.name,
      unit: m.unit,
      opening_stock: open,
      in_stock: 0,
      out_cooler_l1: outL1,
      out_cooler_l1_time: outL1Time,
      out_cooler_l2: outL2,
      out_cooler_l2_time: outL2Time,
      closing_stock: close,
      notes: '',
      updated_by_name: 'Nhân Viên Mèn & Cafe',
    };
  });
};

// Seed generator for Bar Bánh matching Photo 2
export const getSampleBakeryBar = (date: string): BakeryBarItem[] => {
  return MASTER_BAKERY_BAR.map((m, idx) => {
    let inStock = 0;
    let salesMorning = 0;
    let salesAfternoon = 0;

    // Khớp số liệu từ ảnh scan "BAR BÁNH"
    if (m.name.includes('Brownies')) { inStock = 2; salesAfternoon = 4; }
    if (m.name.includes('Tiramisu')) { inStock = 4; salesMorning = 4; salesAfternoon = 1; }
    if (m.name.includes('Passion')) { inStock = 4; salesAfternoon = 1; }
    if (m.name.includes('Red Velvet')) { salesMorning = 1; salesAfternoon = 1; }
    if (m.name.includes('Matcha')) { inStock = 4; salesMorning = 3; salesAfternoon = 3; }
    if (m.name.includes('Burnt cheese')) { inStock = 4; salesMorning = 2; salesAfternoon = 3; }
    if (m.name.includes('Sừng bò hạnh nhân')) { inStock = 4; salesMorning = 2; salesAfternoon = 4; }
    if (m.name.includes('Sừng bò kim sa')) { salesAfternoon = 4; }

    const open = m.defaultOpening || 0;
    const close = open + inStock - salesMorning - salesAfternoon;

    return {
      id: `bkb-${idx}-${date}`,
      inventory_date: date,
      category: m.category,
      name: m.name,
      unit: m.unit,
      opening_stock: open,
      in_stock: inStock,
      sales_morning: salesMorning,
      sales_afternoon: salesAfternoon,
      closing_stock: close,
      notes: '',
      updated_by_name: 'Nhân Viên Mèn & Cafe',
    };
  });
};

export const INITIAL_LOGIN_LOGS: LoginLog[] = [
  {
    id: 'll-1',
    user_id: 'u-1',
    username: 'admin',
    full_name: 'Quản Trị Viên (Admin)',
    status: 'success',
    device_info: 'Chrome / Windows',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'al-1',
    user_id: 'u-2',
    username: 'nhanvien',
    full_name: 'Nhân Viên Mèn & Cafe',
    action: 'UPDATE',
    target_module: 'bar_nvl',
    target_name: 'Sữa Tươi thanh trùng (950ml/hộp)',
    inventory_date: getTodayDateString(),
    details: 'Cập nhật Nhập hàng: 12 Hộp. Tồn cuối: 19 Hộp',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];
