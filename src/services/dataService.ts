import {
  User,
  WarehouseNVLItem,
  BarNVLItem,
  BakeryStorageItem,
  BakeryBarItem,
  LoginLog,
  ActivityLog,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_LOGIN_LOGS,
  INITIAL_ACTIVITY_LOGS,
  getTodayDateString,
  getPreviousDateString,
  MASTER_BAR_NVL,
  MASTER_WAREHOUSE_NVL,
  MASTER_BAKERY_STORAGE,
  MASTER_BAKERY_BAR,
  getSampleWarehouseNVL,
  getSampleBarNVL,
  getSampleBakeryStorage,
  getSampleBakeryBar,
} from '../data/mockSeed';
import { getSupabaseClient } from './supabase';

const STORAGE_KEYS = {
  CURRENT_USER: 'kiemkho_current_user',
  USERS: 'kiemkho_users',
  WAREHOUSE_NVL: 'kiemkho_warehouse_nvl',
  BAR_NVL: 'kiemkho_bar_nvl',
  BAKERY_STORAGE: 'kiemkho_bakery_storage',
  BAKERY_BAR: 'kiemkho_bakery_bar',
  ACTIVITY_LOGS: 'kiemkho_activity_logs',
  LOGIN_LOGS: 'kiemkho_login_logs',
};

const getFromLocal = <T>(key: string, defaultVal: T): T => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultVal;
  } catch {
    return defaultVal;
  }
};

const saveToLocal = <T>(key: string, val: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.error('Lỗi lưu LocalStorage:', e);
  }
};

// Khởi tạo dữ liệu mẫu chuẩn của Mèn & Cafe Phan Đình Phùng
export const initializeLocalStorageData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    saveToLocal(STORAGE_KEYS.USERS, INITIAL_USERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.LOGIN_LOGS)) {
    saveToLocal(STORAGE_KEYS.LOGIN_LOGS, INITIAL_LOGIN_LOGS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOGS)) {
    saveToLocal(STORAGE_KEYS.ACTIVITY_LOGS, INITIAL_ACTIVITY_LOGS);
  }

  const today = getTodayDateString();
  if (!localStorage.getItem(STORAGE_KEYS.WAREHOUSE_NVL)) {
    saveToLocal(STORAGE_KEYS.WAREHOUSE_NVL, getSampleWarehouseNVL(today));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BAR_NVL)) {
    saveToLocal(STORAGE_KEYS.BAR_NVL, getSampleBarNVL(today));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BAKERY_STORAGE)) {
    saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, getSampleBakeryStorage(today));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BAKERY_BAR)) {
    saveToLocal(STORAGE_KEYS.BAKERY_BAR, getSampleBakeryBar(today));
  }
};

initializeLocalStorageData();

// ==========================================
// 1. AUTH & USER
// ==========================================
export const getCurrentUser = (): User | null => {
  return getFromLocal<User | null>(STORAGE_KEYS.CURRENT_USER, INITIAL_USERS[0]);
};

export const setCurrentUser = (user: User | null): void => {
  if (user) {
    saveToLocal(STORAGE_KEYS.CURRENT_USER, user);
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

export const login = async (username: string, password: string): Promise<{ success: boolean; user?: User; message?: string }> => {
  const supabase = getSupabaseClient();
  let foundUser: User | null = null;

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('system_users')
        .select('*')
        .eq('username', username)
        .eq('password_hash', password)
        .single();
      
      if (!error && data) {
        foundUser = data as User;
      }
    } catch (e) {
      console.warn('Lỗi kiểm tra Supabase login:', e);
    }
  }

  if (!foundUser) {
    const users = getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    foundUser = users.find(u => u.username === username && u.password_hash === password) || null;
  }

  const logStatus = foundUser ? (foundUser.status === 'locked' ? 'failed' : 'success') : 'failed';
  const loginLog: LoginLog = {
    id: `ll-${Date.now()}`,
    user_id: foundUser?.id,
    username,
    full_name: foundUser?.full_name || 'Khách không xác định',
    status: logStatus,
    device_info: `${navigator.userAgent.slice(0, 80)}`,
    created_at: new Date().toISOString(),
  };

  await addLoginLog(loginLog);

  if (!foundUser) {
    return { success: false, message: 'Sai tên đăng nhập hoặc mật khẩu!' };
  }

  if (foundUser.status === 'locked') {
    return { success: false, message: 'Tài khoản của bạn đã bị quản trị viên khóa!' };
  }

  setCurrentUser(foundUser);
  return { success: true, user: foundUser };
};

export const logout = async (): Promise<void> => {
  setCurrentUser(null);
};

// ==========================================
// 2. USER MANAGEMENT (ADMIN)
// ==========================================
export const getUsers = async (): Promise<User[]> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('system_users').select('*').order('created_at', { ascending: true });
      if (!error && data && data.length > 0) return data as User[];
    } catch (e) {
      console.warn('Supabase getUsers error:', e);
    }
  }
  return getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
};

export const createUser = async (userData: Omit<User, 'id' | 'created_at'>): Promise<User> => {
  const newUser: User = {
    ...userData,
    id: `u-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('system_users').insert([newUser]).select().single();
      if (!error && data) {
        await logActivity({
          action: 'CREATE',
          target_module: 'user',
          target_name: newUser.username,
          details: `Tạo tài khoản: ${newUser.full_name} (${newUser.username})`,
        });
        return data as User;
      }
    } catch (e) {
      console.warn('Supabase createUser error:', e);
    }
  }

  const users = getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  users.push(newUser);
  saveToLocal(STORAGE_KEYS.USERS, users);

  await logActivity({
    action: 'CREATE',
    target_module: 'user',
    target_name: newUser.username,
    details: `Tạo tài khoản: ${newUser.full_name} (${newUser.username})`,
  });

  return newUser;
};

export const updateUser = async (id: string, updates: Partial<User>): Promise<void> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('system_users').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id);
    } catch (e) {
      console.warn('Supabase updateUser error:', e);
    }
  }

  const users = getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  const idx = users.findIndex(u => u.id === id);
  if (idx !== -1) {
    users[idx] = { ...users[idx], ...updates, updated_at: new Date().toISOString() };
    saveToLocal(STORAGE_KEYS.USERS, users);

    await logActivity({
      action: 'UPDATE',
      target_module: 'user',
      target_name: users[idx].username,
      details: `Cập nhật thông tin/quyền hạn tài khoản: ${users[idx].full_name}`,
    });
  }
};

export const deleteUser = async (id: string): Promise<void> => {
  const users = getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  const target = users.find(u => u.id === id);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('system_users').delete().eq('id', id);
    } catch (e) {
      console.warn('Supabase deleteUser error:', e);
    }
  }

  saveToLocal(STORAGE_KEYS.USERS, users.filter(u => u.id !== id));

  if (target) {
    await logActivity({
      action: 'DELETE',
      target_module: 'user',
      target_name: target.username,
      details: `Xóa tài khoản: ${target.full_name} (${target.username})`,
    });
  }
};

// ==========================================
// 3. LOGS SERVICE
// ==========================================
export const addLoginLog = async (log: LoginLog): Promise<void> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('login_logs').insert([log]);
    } catch (e) {
      console.warn('Supabase insert login_logs error:', e);
    }
  }

  const logs = getFromLocal<LoginLog[]>(STORAGE_KEYS.LOGIN_LOGS, []);
  logs.unshift(log);
  saveToLocal(STORAGE_KEYS.LOGIN_LOGS, logs.slice(0, 300));
};

export const getLoginLogs = async (): Promise<LoginLog[]> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('login_logs').select('*').order('created_at', { ascending: false }).limit(200);
      if (!error && data) return data as LoginLog[];
    } catch (e) {
      console.warn('Supabase getLoginLogs error:', e);
    }
  }
  return getFromLocal<LoginLog[]>(STORAGE_KEYS.LOGIN_LOGS, []);
};

export const logActivity = async (entry: {
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT_EXCEL' | 'EXPORT_IMAGE';
  target_module: 'warehouse_nvl' | 'bar_nvl' | 'bakery_storage' | 'bakery_bar' | 'user';
  target_name: string;
  inventory_date?: string;
  details: string;
}): Promise<void> => {
  const currentUser = getCurrentUser();
  const log: ActivityLog = {
    id: `al-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    user_id: currentUser?.id,
    username: currentUser?.username || 'system',
    full_name: currentUser?.full_name || 'Hệ thống tự động',
    action: entry.action,
    target_module: entry.target_module,
    target_name: entry.target_name,
    inventory_date: entry.inventory_date || getTodayDateString(),
    details: entry.details,
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('activity_logs').insert([log]);
    } catch (e) {
      console.warn('Supabase insert activity_logs error:', e);
    }
  }

  const logs = getFromLocal<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, []);
  logs.unshift(log);
  saveToLocal(STORAGE_KEYS.ACTIVITY_LOGS, logs.slice(0, 500));
};

export const getActivityLogs = async (): Promise<ActivityLog[]> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(300);
      if (!error && data) return data as ActivityLog[];
    } catch (e) {
      console.warn('Supabase getActivityLogs error:', e);
    }
  }
  return getFromLocal<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, []);
};

// ===================================================================
// 4. KHO TỔNG (warehouse_nvl) - LUÔN HIỂN THỊ ĐẦY ĐỦ VÀ TỰ ĐỘNG TỒN LIÊN TỤC
// ===================================================================
export const getWarehouseNVL = async (date: string): Promise<WarehouseNVLItem[]> => {
  const all = getFromLocal<WarehouseNVLItem[]>(STORAGE_KEYS.WAREHOUSE_NVL, []);
  let forDate = all.filter(item => item.inventory_date === date);

  // Nếu ngày này chưa có dữ liệu, tự động kế thừa từ tồn cuối ngày hôm trước!
  if (forDate.length === 0) {
    const prevDate = getPreviousDateString(date);
    const prevItems = all.filter(item => item.inventory_date === prevDate);

    const newItems: WarehouseNVLItem[] = MASTER_WAREHOUSE_NVL.map((m, idx) => {
      const prev = prevItems.find(p => p.name === m.name);
      const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);

      return {
        id: `wnvl-${idx}-${date}`,
        inventory_date: date,
        category: m.category,
        name: m.name,
        unit: m.unit,
        opening_stock: opening,
        in_stock: 0,
        out_stock: 0,
        closing_stock: opening,
        notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
        updated_by_name: 'Hệ thống tự động',
      };
    });

    saveToLocal(STORAGE_KEYS.WAREHOUSE_NVL, [...all, ...newItems]);
    return newItems;
  }

  // Đảm bảo không bị thiếu mặt hàng nào từ danh mục gốc
  const missingMaster = MASTER_WAREHOUSE_NVL.filter(m => !forDate.some(f => f.name === m.name));
  if (missingMaster.length > 0) {
    const additional: WarehouseNVLItem[] = missingMaster.map((m, idx) => ({
      id: `wnvl-add-${idx}-${date}`,
      inventory_date: date,
      category: m.category,
      name: m.name,
      unit: m.unit,
      opening_stock: m.defaultOpening || 0,
      in_stock: 0,
      out_stock: 0,
      closing_stock: m.defaultOpening || 0,
      notes: '',
      updated_by_name: 'Hệ thống',
    }));
    forDate = [...forDate, ...additional];
    saveToLocal(STORAGE_KEYS.WAREHOUSE_NVL, [...all, ...additional]);
  }

  return forDate;
};

export const saveWarehouseNVLItem = async (
  itemData: Omit<WarehouseNVLItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
  id?: string
): Promise<WarehouseNVLItem> => {
  const currentUser = getCurrentUser();
  const closing_stock = Number(itemData.opening_stock) + Number(itemData.in_stock) - Number(itemData.out_stock);
  const now = new Date().toISOString();

  const item: WarehouseNVLItem = {
    ...itemData,
    id: id || `wnvl-${Date.now()}`,
    closing_stock,
    updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
    updated_at: now,
    created_at: id ? undefined : now,
  };

  const all = getFromLocal<WarehouseNVLItem[]>(STORAGE_KEYS.WAREHOUSE_NVL, []);
  let updatedList: WarehouseNVLItem[];
  if (id) {
    updatedList = all.map(i => i.id === id ? { ...i, ...item } : i);
  } else {
    updatedList = [...all, item];
  }
  saveToLocal(STORAGE_KEYS.WAREHOUSE_NVL, updatedList);

  await logActivity({
    action: id ? 'UPDATE' : 'CREATE',
    target_module: 'warehouse_nvl',
    target_name: item.name,
    inventory_date: item.inventory_date,
    details: `Kho Tổng [${item.name}]: Tồn đầu ${item.opening_stock}, Nhập ${item.in_stock}, Xuất ${item.out_stock} -> Tồn cuối ${closing_stock}`,
  });

  return item;
};

export const deleteWarehouseNVLItem = async (id: string): Promise<void> => {
  const all = getFromLocal<WarehouseNVLItem[]>(STORAGE_KEYS.WAREHOUSE_NVL, []);
  const target = all.find(i => i.id === id);
  saveToLocal(STORAGE_KEYS.WAREHOUSE_NVL, all.filter(i => i.id !== id));

  if (target) {
    await logActivity({
      action: 'DELETE',
      target_module: 'warehouse_nvl',
      target_name: target.name,
      inventory_date: target.inventory_date,
      details: `Xóa mặt hàng kho tổng: ${target.name}`,
    });
  }
};

// ===================================================================
// 5. KHO BAR (bar_nvl) - LUÔN HIỂN THỊ ĐẦY ĐỦ VÀ TỰ ĐỘNG TỒN LIÊN TỤC
// ===================================================================
export const getBarNVL = async (date: string): Promise<BarNVLItem[]> => {
  const all = getFromLocal<BarNVLItem[]>(STORAGE_KEYS.BAR_NVL, []);
  let forDate = all.filter(item => item.inventory_date === date);

  if (forDate.length === 0) {
    const prevDate = getPreviousDateString(date);
    const prevItems = all.filter(item => item.inventory_date === prevDate);

    const newItems: BarNVLItem[] = MASTER_BAR_NVL.map((m, idx) => {
      const prev = prevItems.find(p => p.name === m.name);
      const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);

      return {
        id: `bar-${idx}-${date}`,
        inventory_date: date,
        category: m.category,
        name: m.name,
        unit: m.unit,
        opening_stock: opening,
        in_stock: 0,
        out_stock: 0,
        closing_stock: opening,
        notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
        updated_by_name: 'Hệ thống tự động',
      };
    });

    saveToLocal(STORAGE_KEYS.BAR_NVL, [...all, ...newItems]);
    return newItems;
  }

  const missingMaster = MASTER_BAR_NVL.filter(m => !forDate.some(f => f.name === m.name));
  if (missingMaster.length > 0) {
    const additional: BarNVLItem[] = missingMaster.map((m, idx) => ({
      id: `bar-add-${idx}-${date}`,
      inventory_date: date,
      category: m.category,
      name: m.name,
      unit: m.unit,
      opening_stock: m.defaultOpening || 0,
      in_stock: 0,
      out_stock: 0,
      closing_stock: m.defaultOpening || 0,
      notes: '',
      updated_by_name: 'Hệ thống',
    }));
    forDate = [...forDate, ...additional];
    saveToLocal(STORAGE_KEYS.BAR_NVL, [...all, ...additional]);
  }

  return forDate;
};

export const saveBarNVLItem = async (
  itemData: Omit<BarNVLItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
  id?: string
): Promise<BarNVLItem> => {
  const currentUser = getCurrentUser();
  const closing_stock = Number(itemData.opening_stock) + Number(itemData.in_stock) - Number(itemData.out_stock);
  const now = new Date().toISOString();

  const item: BarNVLItem = {
    ...itemData,
    id: id || `bar-${Date.now()}`,
    closing_stock,
    updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
    updated_at: now,
    created_at: id ? undefined : now,
  };

  const all = getFromLocal<BarNVLItem[]>(STORAGE_KEYS.BAR_NVL, []);
  let updatedList: BarNVLItem[];
  if (id) {
    updatedList = all.map(i => i.id === id ? { ...i, ...item } : i);
  } else {
    updatedList = [...all, item];
  }
  saveToLocal(STORAGE_KEYS.BAR_NVL, updatedList);

  await logActivity({
    action: id ? 'UPDATE' : 'CREATE',
    target_module: 'bar_nvl',
    target_name: item.name,
    inventory_date: item.inventory_date,
    details: `Tồn Quầy Bar [${item.name}]: Tồn đầu ${item.opening_stock}, Nhập ${item.in_stock}, Xuất ${item.out_stock} -> Tồn cuối ${closing_stock}`,
  });

  return item;
};

export const deleteBarNVLItem = async (id: string): Promise<void> => {
  const all = getFromLocal<BarNVLItem[]>(STORAGE_KEYS.BAR_NVL, []);
  const target = all.find(i => i.id === id);
  saveToLocal(STORAGE_KEYS.BAR_NVL, all.filter(i => i.id !== id));

  if (target) {
    await logActivity({
      action: 'DELETE',
      target_module: 'bar_nvl',
      target_name: target.name,
      inventory_date: target.inventory_date,
      details: `Xóa NVL quầy bar: ${target.name}`,
    });
  }
};

// ===================================================================
// 6. KHO BÁNH (bakery_storage) - LUÔN HIỂN THỊ ĐẦY ĐỦ VÀ TỰ ĐỘNG TỒN LIÊN TỤC
// ===================================================================
export const getBakeryStorage = async (date: string): Promise<BakeryStorageItem[]> => {
  const all = getFromLocal<BakeryStorageItem[]>(STORAGE_KEYS.BAKERY_STORAGE, []);
  let forDate = all.filter(item => item.inventory_date === date);

  if (forDate.length === 0) {
    const prevDate = getPreviousDateString(date);
    const prevItems = all.filter(item => item.inventory_date === prevDate);

    const newItems: BakeryStorageItem[] = MASTER_BAKERY_STORAGE.map((m, idx) => {
      const prev = prevItems.find(p => p.name === m.name);
      const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);

      return {
        id: `bks-${idx}-${date}`,
        inventory_date: date,
        category: m.category,
        name: m.name,
        unit: m.unit,
        opening_stock: opening,
        in_stock: 0,
        out_cooler_l1: 0,
        out_cooler_l1_time: '',
        out_cooler_l2: 0,
        out_cooler_l2_time: '',
        closing_stock: opening,
        notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
        updated_by_name: 'Hệ thống tự động',
      };
    });

    saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, [...all, ...newItems]);
    return newItems;
  }

  const missingMaster = MASTER_BAKERY_STORAGE.filter(m => !forDate.some(f => f.name === m.name));
  if (missingMaster.length > 0) {
    const additional: BakeryStorageItem[] = missingMaster.map((m, idx) => ({
      id: `bks-add-${idx}-${date}`,
      inventory_date: date,
      category: m.category,
      name: m.name,
      unit: m.unit,
      opening_stock: m.defaultOpening || 0,
      in_stock: 0,
      out_cooler_l1: 0,
      out_cooler_l1_time: '',
      out_cooler_l2: 0,
      out_cooler_l2_time: '',
      closing_stock: m.defaultOpening || 0,
      notes: '',
      updated_by_name: 'Hệ thống',
    }));
    forDate = [...forDate, ...additional];
    saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, [...all, ...additional]);
  }

  return forDate;
};

export const saveBakeryStorageItem = async (
  itemData: Omit<BakeryStorageItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
  id?: string
): Promise<BakeryStorageItem> => {
  const currentUser = getCurrentUser();
  const closing_stock = 
    Number(itemData.opening_stock) + 
    Number(itemData.in_stock) - 
    Number(itemData.out_cooler_l1) - 
    Number(itemData.out_cooler_l2);
  const now = new Date().toISOString();

  const item: BakeryStorageItem = {
    ...itemData,
    id: id || `bks-${Date.now()}`,
    closing_stock,
    updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
    updated_at: now,
    created_at: id ? undefined : now,
  };

  const all = getFromLocal<BakeryStorageItem[]>(STORAGE_KEYS.BAKERY_STORAGE, []);
  let updatedList: BakeryStorageItem[];
  if (id) {
    updatedList = all.map(i => i.id === id ? { ...i, ...item } : i);
  } else {
    updatedList = [...all, item];
  }
  saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, updatedList);

  await logActivity({
    action: id ? 'UPDATE' : 'CREATE',
    target_module: 'bakery_storage',
    target_name: item.name,
    inventory_date: item.inventory_date,
    details: `Kho Bánh [${item.name}]: Tồn đầu ${item.opening_stock}, Nhập ${item.in_stock}, Xuất L1 ${item.out_cooler_l1} (${item.out_cooler_l1_time || 'N/A'}), Xuất L2 ${item.out_cooler_l2} (${item.out_cooler_l2_time || 'N/A'}) -> Tồn cuối ${closing_stock}`,
  });

  return item;
};

export const deleteBakeryStorageItem = async (id: string): Promise<void> => {
  const all = getFromLocal<BakeryStorageItem[]>(STORAGE_KEYS.BAKERY_STORAGE, []);
  const target = all.find(i => i.id === id);
  saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, all.filter(i => i.id !== id));

  if (target) {
    await logActivity({
      action: 'DELETE',
      target_module: 'bakery_storage',
      target_name: target.name,
      inventory_date: target.inventory_date,
      details: `Xóa bánh: ${target.name}`,
    });
  }
};

// ===================================================================
// 7. BAR BÁNH (bakery_bar) - LUÔN HIỂN THỊ ĐẦY ĐỦ VÀ TỰ ĐỘNG TỒN LIÊN TỤC
// ===================================================================
export const getBakeryBar = async (date: string): Promise<BakeryBarItem[]> => {
  const all = getFromLocal<BakeryBarItem[]>(STORAGE_KEYS.BAKERY_BAR, []);
  let forDate = all.filter(item => item.inventory_date === date);

  if (forDate.length === 0) {
    const prevDate = getPreviousDateString(date);
    const prevItems = all.filter(item => item.inventory_date === prevDate);

    const newItems: BakeryBarItem[] = MASTER_BAKERY_BAR.map((m, idx) => {
      const prev = prevItems.find(p => p.name === m.name);
      const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);

      return {
        id: `bkb-${idx}-${date}`,
        inventory_date: date,
        category: m.category,
        name: m.name,
        unit: m.unit,
        opening_stock: opening,
        in_stock: 0,
        sales_morning: 0,
        sales_afternoon: 0,
        closing_stock: opening,
        notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
        updated_by_name: 'Hệ thống tự động',
      };
    });

    saveToLocal(STORAGE_KEYS.BAKERY_BAR, [...all, ...newItems]);
    return newItems;
  }

  const missingMaster = MASTER_BAKERY_BAR.filter(m => !forDate.some(f => f.name === m.name));
  if (missingMaster.length > 0) {
    const additional: BakeryBarItem[] = missingMaster.map((m, idx) => ({
      id: `bkb-add-${idx}-${date}`,
      inventory_date: date,
      category: m.category,
      name: m.name,
      unit: m.unit,
      opening_stock: m.defaultOpening || 0,
      in_stock: 0,
      sales_morning: 0,
      sales_afternoon: 0,
      closing_stock: m.defaultOpening || 0,
      notes: '',
      updated_by_name: 'Hệ thống',
    }));
    forDate = [...forDate, ...additional];
    saveToLocal(STORAGE_KEYS.BAKERY_BAR, [...all, ...additional]);
  }

  return forDate;
};

export const saveBakeryBarItem = async (
  itemData: Omit<BakeryBarItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
  id?: string
): Promise<BakeryBarItem> => {
  const currentUser = getCurrentUser();
  const closing_stock = 
    Number(itemData.opening_stock) + 
    Number(itemData.in_stock) - 
    Number(itemData.sales_morning) - 
    Number(itemData.sales_afternoon);
  const now = new Date().toISOString();

  const item: BakeryBarItem = {
    ...itemData,
    id: id || `bkb-${Date.now()}`,
    closing_stock,
    updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
    updated_at: now,
    created_at: id ? undefined : now,
  };

  const all = getFromLocal<BakeryBarItem[]>(STORAGE_KEYS.BAKERY_BAR, []);
  let updatedList: BakeryBarItem[];
  if (id) {
    updatedList = all.map(i => i.id === id ? { ...i, ...item } : i);
  } else {
    updatedList = [...all, item];
  }
  saveToLocal(STORAGE_KEYS.BAKERY_BAR, updatedList);

  await logActivity({
    action: id ? 'UPDATE' : 'CREATE',
    target_module: 'bakery_bar',
    target_name: item.name,
    inventory_date: item.inventory_date,
    details: `Bar Bánh [${item.name}]: Tồn đầu ${item.opening_stock}, Nhập ${item.in_stock}, Bán sáng ${item.sales_morning}, Bán chiều ${item.sales_afternoon} -> Tồn cuối ${closing_stock}`,
  });

  return item;
};

export const deleteBakeryBarItem = async (id: string): Promise<void> => {
  const all = getFromLocal<BakeryBarItem[]>(STORAGE_KEYS.BAKERY_BAR, []);
  const target = all.find(i => i.id === id);
  saveToLocal(STORAGE_KEYS.BAKERY_BAR, all.filter(i => i.id !== id));

  if (target) {
    await logActivity({
      action: 'DELETE',
      target_module: 'bakery_bar',
      target_name: target.name,
      inventory_date: target.inventory_date,
      details: `Xóa bánh bar: ${target.name}`,
    });
  }
};

// ==========================================
// 8. TỰ ĐỘNG ĐỒNG BỘ TỒN ĐẦU TỪ HÔM TRƯỚC
// ==========================================
export const syncOpeningFromPreviousDay = async (
  moduleType: 'warehouse_nvl' | 'bar_nvl' | 'bakery_storage' | 'bakery_bar',
  targetDate: string
): Promise<number> => {
  const prevDate = getPreviousDateString(targetDate);
  let updatedCount = 0;

  if (moduleType === 'bar_nvl') {
    const prevItems = await getBarNVL(prevDate);
    const currItems = await getBarNVL(targetDate);
    for (const c of currItems) {
      const p = prevItems.find(item => item.name === c.name);
      if (p && Number(c.opening_stock) !== Number(p.closing_stock)) {
        await saveBarNVLItem({
          ...c,
          opening_stock: Number(p.closing_stock),
        }, c.id);
        updatedCount++;
      }
    }
  } else if (moduleType === 'warehouse_nvl') {
    const prevItems = await getWarehouseNVL(prevDate);
    const currItems = await getWarehouseNVL(targetDate);
    for (const c of currItems) {
      const p = prevItems.find(item => item.name === c.name);
      if (p && Number(c.opening_stock) !== Number(p.closing_stock)) {
        await saveWarehouseNVLItem({
          ...c,
          opening_stock: Number(p.closing_stock),
        }, c.id);
        updatedCount++;
      }
    }
  } else if (moduleType === 'bakery_storage') {
    const prevItems = await getBakeryStorage(prevDate);
    const currItems = await getBakeryStorage(targetDate);
    for (const c of currItems) {
      const p = prevItems.find(item => item.name === c.name);
      if (p && Number(c.opening_stock) !== Number(p.closing_stock)) {
        await saveBakeryStorageItem({
          ...c,
          opening_stock: Number(p.closing_stock),
        }, c.id);
        updatedCount++;
      }
    }
  } else if (moduleType === 'bakery_bar') {
    const prevItems = await getBakeryBar(prevDate);
    const currItems = await getBakeryBar(targetDate);
    for (const c of currItems) {
      const p = prevItems.find(item => item.name === c.name);
      if (p && Number(c.opening_stock) !== Number(p.closing_stock)) {
        await saveBakeryBarItem({
          ...c,
          opening_stock: Number(p.closing_stock),
        }, c.id);
        updatedCount++;
      }
    }
  }

  return updatedCount;
};
