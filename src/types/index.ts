export type UserRole = 'admin' | 'staff' | 'manager';
export type UserStatus = 'active' | 'locked';

export interface UserPermissions {
  can_manage_warehouse: boolean;
  can_manage_bar: boolean;
  can_manage_bakery_storage: boolean;
  can_manage_bakery_bar: boolean;
  can_manage_users: boolean;
  can_export_excel: boolean;
  can_delete_records: boolean;
}

export interface User extends UserPermissions {
  id: string;
  username: string;
  full_name: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at?: string;
}

export interface WarehouseNVLItem {
  id: string;
  inventory_date: string; // YYYY-MM-DD
  category: string;
  name: string;
  unit: string;
  opening_stock: number | string;
  in_stock: number | string;
  out_stock: number | string;
  damaged?: number | string; // Hư hỏng
  closing_stock: number | string; // opening_stock + in_stock - out_stock - damaged
  notes?: string;
  updated_by_name?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BarNVLItem {
  id: string;
  inventory_date: string; // YYYY-MM-DD
  category: string;
  name: string;
  unit: string;
  opening_stock: number | string;
  in_stock: number | string;
  out_stock: number | string;
  transfer_out?: number | string; // Điều chuyển
  damaged?: number | string; // Hư hỏng
  closing_stock: number | string; // Tồn cuối - nhập liệu thủ công
  // Đã sử dụng = Tồn đầu + Nhập - Xuất - Điều chuyển - Hư hỏng - Tồn cuối (tính tự động)
  notes?: string;
  updated_by_name?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BakeryStorageItem {
  id: string;
  inventory_date: string; // YYYY-MM-DD
  category: string;
  name: string;
  unit: string;
  opening_stock: number | string;
  in_stock: number | string;
  out_cooler_l1: number | string;
  out_cooler_l1_time: string; // e.g. "08:30"
  out_cooler_l2: number | string;
  out_cooler_l2_time: string; // e.g. "14:15"
  damaged?: number | string; // Hư hỏng
  closing_stock: number | string; // opening_stock + in_stock - out_cooler_l1 - out_cooler_l2 - damaged
  notes?: string;
  updated_by_name?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BakeryBarItem {
  id: string;
  inventory_date: string; // YYYY-MM-DD
  category: string;
  name: string;
  unit: string;
  opening_stock: number | string;
  in_stock: number | string;
  sales_morning: number | string;
  sales_afternoon: number | string;
  damaged?: number | string; // Hư hỏng
  closing_stock: number | string; // opening_stock + in_stock - sales_morning - sales_afternoon - damaged
  notes?: string;
  updated_by_name?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LoginLog {
  id: string;
  user_id?: string;
  username: string;
  full_name: string;
  status: 'success' | 'failed';
  device_info?: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id?: string;
  username: string;
  full_name: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT_EXCEL' | 'EXPORT_IMAGE';
  target_module: 'warehouse_nvl' | 'bar_nvl' | 'bakery_storage' | 'bakery_bar' | 'user';
  target_name: string;
  inventory_date?: string;
  details: string;
  created_at: string;
}

export type AppModule = 
  | 'warehouse_nvl' 
  | 'bar_nvl' 
  | 'bakery_storage' 
  | 'bakery_bar' 
  | 'users' 
  | 'activity_logs' 
  | 'login_logs';
