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

// Helper kiểm tra chuỗi có phải UUID hợp lệ của PostgreSQL không
export const isValidUUID = (str?: string): boolean => {
  if (!str) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
};

// Helper sinh UUID v4 chuẩn
export const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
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
  return getFromLocal<User | null>(STORAGE_KEYS.CURRENT_USER, null);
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
        .eq('username', username.trim().toLowerCase())
        .eq('password_hash', password.trim())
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
    foundUser = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase() && u.password_hash === password.trim()) || null;
  }

  const logStatus = foundUser ? (foundUser.status === 'locked' ? 'failed' : 'success') : 'failed';
  const loginLog: LoginLog = {
    id: generateUUID(),
    user_id: isValidUUID(foundUser?.id) ? foundUser?.id : undefined,
    username: username.trim().toLowerCase(),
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
// 2. USER MANAGEMENT (CRUD VỚI SUPABASE & LOCALSTORAGE)
// ==========================================
export const getUsers = async (): Promise<User[]> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('system_users')
        .select('*')
        .order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        saveToLocal(STORAGE_KEYS.USERS, data);
        return data as User[];
      }
    } catch (e) {
      console.warn('Supabase getUsers error:', e);
    }
  }
  return getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
};

export const createUser = async (userData: Omit<User, 'id' | 'created_at'>): Promise<User> => {
  const supabase = getSupabaseClient();
  const normalizedUsername = userData.username.trim().toLowerCase();

  if (supabase) {
    try {
      // KHÔNG truyền id tùy tiện dạng chuỗi để Supabase tự sinh UUID chuẩn (uuid_generate_v4())
      const userPayload = {
        username: normalizedUsername,
        full_name: userData.full_name.trim(),
        password_hash: userData.password_hash.trim(),
        role: userData.role,
        status: userData.status || 'active',
        can_manage_warehouse: Boolean(userData.can_manage_warehouse),
        can_manage_bar: Boolean(userData.can_manage_bar),
        can_manage_bakery_storage: Boolean(userData.can_manage_bakery_storage),
        can_manage_bakery_bar: Boolean(userData.can_manage_bakery_bar),
        can_manage_users: Boolean(userData.can_manage_users),
        can_export_excel: Boolean(userData.can_export_excel),
        can_delete_records: Boolean(userData.can_delete_records),
      };

      const { data, error } = await supabase
        .from('system_users')
        .insert([userPayload])
        .select()
        .single();

      if (error) {
        console.error('Lỗi Supabase khi tạo tài khoản:', error);
        alert(`Lỗi tạo tài khoản trên Supabase: ${error.message}`);
        throw error;
      }

      if (data) {
        const users = getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
        const updatedUsers = [...users.filter(u => u.username !== data.username), data as User];
        saveToLocal(STORAGE_KEYS.USERS, updatedUsers);

        await logActivity({
          action: 'CREATE',
          target_module: 'user',
          target_name: data.username,
          details: `Tạo tài khoản thành công trên Supabase: ${data.full_name} (@${data.username})`,
        });

        return data as User;
      }
    } catch (e: any) {
      console.error('Supabase createUser exception:', e);
      throw e;
    }
  }

  // Fallback cục bộ khi chưa kết nối Supabase
  const newUser: User = {
    ...userData,
    username: normalizedUsername,
    id: generateUUID(),
    created_at: new Date().toISOString(),
  };

  const users = getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  users.push(newUser);
  saveToLocal(STORAGE_KEYS.USERS, users);

  await logActivity({
    action: 'CREATE',
    target_module: 'user',
    target_name: newUser.username,
    details: `Tạo tài khoản cục bộ: ${newUser.full_name} (@${newUser.username})`,
  });

  return newUser;
};

export const updateUser = async (id: string, updates: Partial<User>): Promise<void> => {
  const supabase = getSupabaseClient();
  const users = getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  const target = users.find(u => u.id === id || (updates.username && u.username === updates.username));

  if (supabase) {
    try {
      const { id: _id, created_at: _c, ...cleanUpdates } = updates as any;
      let query = supabase.from('system_users').update({
        ...cleanUpdates,
        updated_at: new Date().toISOString(),
      });

      if (isValidUUID(id)) {
        query = query.eq('id', id);
      } else if (target?.username) {
        query = query.eq('username', target.username);
      } else if (updates.username) {
        query = query.eq('username', updates.username);
      }

      const { error } = await query;
      if (error) {
        console.error('Supabase updateUser error:', error);
        alert(`Lỗi cập nhật trên Supabase: ${error.message}`);
      }
    } catch (e) {
      console.warn('Supabase updateUser error:', e);
    }
  }

  const idx = users.findIndex(u => u.id === id || (target && u.username === target.username));
  if (idx !== -1) {
    users[idx] = { ...users[idx], ...updates, updated_at: new Date().toISOString() };
    saveToLocal(STORAGE_KEYS.USERS, users);

    await logActivity({
      action: 'UPDATE',
      target_module: 'user',
      target_name: users[idx].username,
      details: `Cập nhật thông tin tài khoản: ${users[idx].full_name} (@${users[idx].username})`,
    });
  }
};

export const deleteUser = async (id: string): Promise<void> => {
  const users = getFromLocal<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  const target = users.find(u => u.id === id);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      let query = supabase.from('system_users').delete();
      if (isValidUUID(id)) {
        query = query.eq('id', id);
      } else if (target?.username) {
        query = query.eq('username', target.username);
      }
      const { error } = await query;
      if (error) {
        console.error('Supabase deleteUser error:', error);
        alert(`Lỗi xóa tài khoản trên Supabase: ${error.message}`);
      }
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
      details: `Xóa tài khoản: ${target.full_name} (@${target.username})`,
    });
  }
};

// ==========================================
// 3. LOGS SERVICE (ĐỒNG BỘ SUPABASE & LOCAL)
// ==========================================
export const addLoginLog = async (log: LoginLog): Promise<void> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const logPayload = {
        user_id: isValidUUID(log.user_id) ? log.user_id : null,
        username: log.username,
        full_name: log.full_name,
        status: log.status,
        device_info: log.device_info || `${navigator.userAgent.slice(0, 100)}`,
      };
      await supabase.from('login_logs').insert([logPayload]);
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
      const { data, error } = await supabase
        .from('login_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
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
    id: generateUUID(),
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
      const logPayload = {
        user_id: isValidUUID(currentUser?.id) ? currentUser?.id : null,
        username: log.username,
        full_name: log.full_name,
        action: log.action,
        target_module: log.target_module,
        target_name: log.target_name,
        inventory_date: log.inventory_date || null,
        details: log.details,
      };
      await supabase.from('activity_logs').insert([logPayload]);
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
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(300);
      if (!error && data) return data as ActivityLog[];
    } catch (e) {
      console.warn('Supabase getActivityLogs error:', e);
    }
  }
  return getFromLocal<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, []);
};

// ===================================================================
// 4. KHO TỔNG (warehouse_nvl) - ĐỒNG BỘ TỨC THÌ LÊN SUPABASE
// ===================================================================
export const getWarehouseNVL = async (date: string): Promise<WarehouseNVLItem[]> => {
  const supabase = getSupabaseClient();

  // 1. Luôn ưu tiên Supabase nếu có kết nối
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('warehouse_nvl')
        .select('*')
        .eq('inventory_date', date)
        .order('created_at', { ascending: true });

      if (!error && data && data.length > 0) {
        saveToLocal(STORAGE_KEYS.WAREHOUSE_NVL, data);
        return data as WarehouseNVLItem[];
      }

      // Ngày này chưa có dữ liệu → lấy tồn cuối ngày hôm trước từ SUPABASE
      const prevDate = getPreviousDateString(date);
      const { data: prevData } = await supabase
        .from('warehouse_nvl')
        .select('*')
        .eq('inventory_date', prevDate)
        .order('created_at', { ascending: true });

      const prevItems: WarehouseNVLItem[] = (prevData || []) as WarehouseNVLItem[];

      const newItems: WarehouseNVLItem[] = MASTER_WAREHOUSE_NVL.map((m) => {
        const prev = prevItems.find(p => p.name === m.name);
        const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);
        return {
          id: generateUUID(),
          inventory_date: date,
          category: m.category,
          name: m.name,
          unit: m.unit,
          opening_stock: opening,
          in_stock: 0,
          out_stock: 0,
          damaged: 0,
          closing_stock: opening,
          notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
          updated_by_name: 'Hệ thống tự động',
        };
      });

      const payloads = newItems.map(item => ({
        inventory_date: item.inventory_date,
        category: item.category,
        name: item.name,
        unit: item.unit,
        opening_stock: Number(item.opening_stock) || 0,
        in_stock: Number(item.in_stock) || 0,
        out_stock: Number(item.out_stock) || 0,
        damaged: Number(item.damaged) || 0,
        notes: item.notes || '',
        updated_by_name: item.updated_by_name,
      }));

      const { data: inserted, error: insertError } = await supabase
        .from('warehouse_nvl')
        .upsert(payloads, { onConflict: 'inventory_date,name' })
        .select();

      if (!insertError && inserted && inserted.length > 0) {
        saveToLocal(STORAGE_KEYS.WAREHOUSE_NVL, inserted);
        return inserted as WarehouseNVLItem[];
      }
    } catch (e) {
      console.warn('Supabase getWarehouseNVL error:', e);
    }
  }

  // 2. Fallback LocalStorage khi mất kết nối Supabase
  const all = getFromLocal<WarehouseNVLItem[]>(STORAGE_KEYS.WAREHOUSE_NVL, []);
  let forDate = all.filter(item => item.inventory_date === date);

  if (forDate.length === 0) {
    const prevDate = getPreviousDateString(date);
    const prevItems = all.filter(item => item.inventory_date === prevDate);

    const newItems: WarehouseNVLItem[] = MASTER_WAREHOUSE_NVL.map((m) => {
      const prev = prevItems.find(p => p.name === m.name);
      const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);
      return {
        id: generateUUID(),
        inventory_date: date,
        category: m.category,
        name: m.name,
        unit: m.unit,
        opening_stock: opening,
        in_stock: 0,
        out_stock: 0,
        damaged: 0,
        closing_stock: opening,
        notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
        updated_by_name: 'Hệ thống tự động',
      };
    });

    saveToLocal(STORAGE_KEYS.WAREHOUSE_NVL, [...all, ...newItems]);
    return newItems;
  }

  return forDate;
};

export const saveWarehouseNVLItem = async (
  itemData: Omit<WarehouseNVLItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
  id?: string
): Promise<WarehouseNVLItem> => {
  const currentUser = getCurrentUser();
  const closing_stock = Number(itemData.opening_stock) + Number(itemData.in_stock) - Number(itemData.out_stock) - Number(itemData.damaged || 0);
  const now = new Date().toISOString();

  let item: WarehouseNVLItem = {
    ...itemData,
    id: id || generateUUID(),
    closing_stock,
    updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
    updated_at: now,
    created_at: id ? undefined : now,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const payload: any = {
        inventory_date: itemData.inventory_date,
        category: itemData.category,
        name: itemData.name,
        unit: itemData.unit,
        opening_stock: Number(itemData.opening_stock) || 0,
        in_stock: Number(itemData.in_stock) || 0,
        out_stock: Number(itemData.out_stock) || 0,
        damaged: Number(itemData.damaged) || 0,
        notes: itemData.notes || '',
        updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
        updated_at: now,
      };
      if (id && isValidUUID(id)) {
        payload.id = id;
      }
      const { data, error } = await supabase
        .from('warehouse_nvl')
        .upsert(payload, { onConflict: 'inventory_date,name' })
        .select()
        .single();

      if (!error && data) {
        item = data as WarehouseNVLItem;
      } else if (error) {
        console.error('Supabase saveWarehouseNVLItem error:', error);
      }
    } catch (e) {
      console.warn('Supabase saveWarehouseNVLItem error:', e);
    }
  }

  const all = getFromLocal<WarehouseNVLItem[]>(STORAGE_KEYS.WAREHOUSE_NVL, []);
  let updatedList: WarehouseNVLItem[];
  if (id) {
    updatedList = all.map(i => (i.id === id || (i.name === item.name && i.inventory_date === item.inventory_date)) ? { ...i, ...item } : i);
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

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      let query = supabase.from('warehouse_nvl').delete();
      if (isValidUUID(id)) {
        query = query.eq('id', id);
      } else if (target) {
        query = query.eq('inventory_date', target.inventory_date).eq('name', target.name);
      }
      const { error } = await query;
      if (error) console.error('Supabase deleteWarehouseNVLItem error:', error);
    } catch (e) {
      console.warn('Supabase deleteWarehouseNVLItem error:', e);
    }
  }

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
// 5. KHO BAR (bar_nvl) - ĐỒNG BỘ TỨC THÌ LÊN SUPABASE
// ===================================================================
export const getBarNVL = async (date: string): Promise<BarNVLItem[]> => {
  const supabase = getSupabaseClient();

  // 1. Luôn ưu tiên Supabase nếu có kết nối
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('bar_nvl')
        .select('*')
        .eq('inventory_date', date)
        .order('created_at', { ascending: true });

      if (!error && data && data.length > 0) {
        saveToLocal(STORAGE_KEYS.BAR_NVL, data);
        return data as BarNVLItem[];
      }

      // Ngày này chưa có → lấy tồn cuối ngày hôm trước từ SUPABASE
      const prevDate = getPreviousDateString(date);
      const { data: prevData } = await supabase
        .from('bar_nvl')
        .select('*')
        .eq('inventory_date', prevDate)
        .order('created_at', { ascending: true });

      const prevItems: BarNVLItem[] = (prevData || []) as BarNVLItem[];

      const newItems: BarNVLItem[] = MASTER_BAR_NVL.map((m) => {
        const prev = prevItems.find(p => p.name === m.name);
        const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);
        return {
          id: generateUUID(),
          inventory_date: date,
          category: m.category,
          name: m.name,
          unit: m.unit,
          opening_stock: opening,
          in_stock: 0,
          out_stock: 0,
          transfer_out: 0,
          damaged: 0,
          closing_stock: opening,
          notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
          updated_by_name: 'Hệ thống tự động',
        };
      });

      const payloads = newItems.map(item => ({
        inventory_date: item.inventory_date,
        category: item.category,
        name: item.name,
        unit: item.unit,
        opening_stock: Number(item.opening_stock) || 0,
        in_stock: Number(item.in_stock) || 0,
        out_stock: Number(item.out_stock) || 0,
        transfer_out: Number(item.transfer_out) || 0,
        damaged: Number(item.damaged) || 0,
        closing_stock: Number(item.closing_stock) || 0,
        notes: item.notes || '',
        updated_by_name: item.updated_by_name,
      }));

      const { data: inserted, error: insertError } = await supabase
        .from('bar_nvl')
        .upsert(payloads, { onConflict: 'inventory_date,name' })
        .select();

      if (!insertError && inserted && inserted.length > 0) {
        saveToLocal(STORAGE_KEYS.BAR_NVL, inserted);
        return inserted as BarNVLItem[];
      }
    } catch (e) {
      console.warn('Supabase getBarNVL error:', e);
    }
  }

  // 2. Fallback LocalStorage khi mất kết nối Supabase
  const all = getFromLocal<BarNVLItem[]>(STORAGE_KEYS.BAR_NVL, []);
  let forDate = all.filter(item => item.inventory_date === date);

  if (forDate.length === 0) {
    const prevDate = getPreviousDateString(date);
    const prevItems = all.filter(item => item.inventory_date === prevDate);

    const newItems: BarNVLItem[] = MASTER_BAR_NVL.map((m) => {
      const prev = prevItems.find(p => p.name === m.name);
      const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);
      return {
        id: generateUUID(),
        inventory_date: date,
        category: m.category,
        name: m.name,
        unit: m.unit,
        opening_stock: opening,
        in_stock: 0,
        out_stock: 0,
        transfer_out: 0,
        damaged: 0,
        closing_stock: opening,
        notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
        updated_by_name: 'Hệ thống tự động',
      };
    });

    saveToLocal(STORAGE_KEYS.BAR_NVL, [...all, ...newItems]);
    return newItems;
  }

  return forDate;
};


export const saveBarNVLItem = async (
  itemData: Omit<BarNVLItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,  // ← THÊM 'closing_stock'
  id?: string
): Promise<BarNVLItem> => {
  const currentUser = getCurrentUser();
  const now = new Date().toISOString();

  // Tự tính closing_stock (giống warehouse_nvl, bakery_storage, bakery_bar)
  const closing_stock =
    Number(itemData.opening_stock) +
    Number(itemData.in_stock) -
    Number(itemData.out_stock) -
    Number(itemData.transfer_out || 0) -
    Number(itemData.damaged || 0);

  let item: BarNVLItem = {
    ...itemData,
    id: id || generateUUID(),
    transfer_out: Number(itemData.transfer_out) || 0,
    closing_stock,
    updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
    updated_at: now,
    created_at: id ? undefined : now,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const payload: any = {
        inventory_date: itemData.inventory_date,
        category: itemData.category,
        name: itemData.name,
        unit: itemData.unit,
        opening_stock: Number(itemData.opening_stock) || 0,
        in_stock: Number(itemData.in_stock) || 0,
        out_stock: Number(itemData.out_stock) || 0,
        transfer_out: Number(itemData.transfer_out) || 0,
        damaged: Number(itemData.damaged) || 0,
        closing_stock,
        notes: itemData.notes || '',
        updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
        updated_at: now,
      };
      if (id && isValidUUID(id)) {
        payload.id = id;
      }
      const { data, error } = await supabase
        .from('bar_nvl')
        .upsert(payload, { onConflict: 'inventory_date,name' })
        .select()
        .single();

      if (!error && data) {
        item = data as BarNVLItem;
      } else if (error) {
        console.error('Supabase saveBarNVLItem error:', error);
      }
    } catch (e) {
      console.warn('Supabase saveBarNVLItem error:', e);
    }
  }

  const all = getFromLocal<BarNVLItem[]>(STORAGE_KEYS.BAR_NVL, []);
  let updatedList: BarNVLItem[];
  if (id) {
    updatedList = all.map(i => (i.id === id || (i.name === item.name && i.inventory_date === item.inventory_date)) ? { ...i, ...item } : i);
  } else {
    updatedList = [...all, item];
  }
  saveToLocal(STORAGE_KEYS.BAR_NVL, updatedList);

  await logActivity({
    action: id ? 'UPDATE' : 'CREATE',
    target_module: 'bar_nvl',
    target_name: item.name,
    inventory_date: item.inventory_date,
    details: `Tồn Quầy Bar [${item.name}]: Tồn đầu ${item.opening_stock}, Nhập ${item.in_stock}, Xuất ${item.out_stock}, Điều chuyển ${item.transfer_out || 0} -> Tồn cuối ${closing_stock}`,
  });

  return item;
};

export const deleteBarNVLItem = async (id: string): Promise<void> => {
  const all = getFromLocal<BarNVLItem[]>(STORAGE_KEYS.BAR_NVL, []);
  const target = all.find(i => i.id === id);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      let query = supabase.from('bar_nvl').delete();
      if (isValidUUID(id)) {
        query = query.eq('id', id);
      } else if (target) {
        query = query.eq('inventory_date', target.inventory_date).eq('name', target.name);
      }
      const { error } = await query;
      if (error) console.error('Supabase deleteBarNVLItem error:', error);
    } catch (e) {
      console.warn('Supabase deleteBarNVLItem error:', e);
    }
  }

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
// 6. KHO BÁNH (bakery_storage) - ĐỒNG BỘ TỨC THÌ LÊN SUPABASE
// ===================================================================
export const getBakeryStorage = async (date: string): Promise<BakeryStorageItem[]> => {
  const supabase = getSupabaseClient();

  // 1. Luôn ưu tiên Supabase nếu có kết nối
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('bakery_storage')
        .select('*')
        .eq('inventory_date', date)
        .order('created_at', { ascending: true });

      if (!error && data && data.length > 0) {
        saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, data);
        return data as BakeryStorageItem[];
      }

      // Ngày này chưa có → lấy tồn cuối ngày hôm trước từ SUPABASE
      const prevDate = getPreviousDateString(date);
      const { data: prevData } = await supabase
        .from('bakery_storage')
        .select('*')
        .eq('inventory_date', prevDate)
        .order('created_at', { ascending: true });

      const prevItems: BakeryStorageItem[] = (prevData || []) as BakeryStorageItem[];

      const newItems: BakeryStorageItem[] = MASTER_BAKERY_STORAGE.map((m) => {
        const prev = prevItems.find(p => p.name === m.name);
        const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);
        return {
          id: generateUUID(),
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
          damaged: 0,
          closing_stock: opening,
          notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
          updated_by_name: 'Hệ thống tự động',
        };
      });

      const payloads = newItems.map(item => ({
        inventory_date: item.inventory_date,
        category: item.category,
        name: item.name,
        unit: item.unit,
        opening_stock: Number(item.opening_stock) || 0,
        in_stock: Number(item.in_stock) || 0,
        out_cooler_l1: Number(item.out_cooler_l1) || 0,
        out_cooler_l1_time: item.out_cooler_l1_time || '',
        out_cooler_l2: Number(item.out_cooler_l2) || 0,
        out_cooler_l2_time: item.out_cooler_l2_time || '',
        damaged: Number(item.damaged) || 0,
        notes: item.notes || '',
        updated_by_name: item.updated_by_name,
      }));

      const { data: inserted, error: insertError } = await supabase
        .from('bakery_storage')
        .upsert(payloads, { onConflict: 'inventory_date,name' })
        .select();

      if (!insertError && inserted && inserted.length > 0) {
        saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, inserted);
        return inserted as BakeryStorageItem[];
      }
    } catch (e) {
      console.warn('Supabase getBakeryStorage error:', e);
    }
  }

  // 2. Fallback LocalStorage khi mất kết nối Supabase
  const all = getFromLocal<BakeryStorageItem[]>(STORAGE_KEYS.BAKERY_STORAGE, []);
  let forDate = all.filter(item => item.inventory_date === date);

  if (forDate.length === 0) {
    const prevDate = getPreviousDateString(date);
    const prevItems = all.filter(item => item.inventory_date === prevDate);

    const newItems: BakeryStorageItem[] = MASTER_BAKERY_STORAGE.map((m) => {
      const prev = prevItems.find(p => p.name === m.name);
      const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);
      return {
        id: generateUUID(),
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
        damaged: 0,
        closing_stock: opening,
        notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
        updated_by_name: 'Hệ thống tự động',
      };
    });

    saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, [...all, ...newItems]);
    return newItems;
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
    Number(itemData.out_cooler_l2) -
    Number(itemData.damaged || 0);
  const now = new Date().toISOString();

  let item: BakeryStorageItem = {
    ...itemData,
    id: id || generateUUID(),
    closing_stock,
    updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
    updated_at: now,
    created_at: id ? undefined : now,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const payload: any = {
        inventory_date: itemData.inventory_date,
        category: itemData.category || 'Bánh',
        name: itemData.name,
        unit: itemData.unit,
        opening_stock: Number(itemData.opening_stock) || 0,
        in_stock: Number(itemData.in_stock) || 0,
        out_cooler_l1: Number(itemData.out_cooler_l1) || 0,
        out_cooler_l1_time: itemData.out_cooler_l1_time || '',
        out_cooler_l2: Number(itemData.out_cooler_l2) || 0,
        out_cooler_l2_time: itemData.out_cooler_l2_time || '',
        damaged: Number(itemData.damaged) || 0,
        notes: itemData.notes || '',
        updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
        updated_at: now,
      };
      if (id && isValidUUID(id)) {
        payload.id = id;
      }
      const { data, error } = await supabase
        .from('bakery_storage')
        .upsert(payload, { onConflict: 'inventory_date,name' })
        .select()
        .single();

      if (!error && data) {
        item = data as BakeryStorageItem;
      } else if (error) {
        console.error('Supabase saveBakeryStorageItem error:', error);
      }
    } catch (e) {
      console.warn('Supabase saveBakeryStorageItem error:', e);
    }
  }

  const all = getFromLocal<BakeryStorageItem[]>(STORAGE_KEYS.BAKERY_STORAGE, []);
  let updatedList: BakeryStorageItem[];
  if (id) {
    updatedList = all.map(i => (i.id === id || (i.name === item.name && i.inventory_date === item.inventory_date)) ? { ...i, ...item } : i);
  } else {
    updatedList = [...all, item];
  }
  saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, updatedList);

  await logActivity({
    action: id ? 'UPDATE' : 'CREATE',
    target_module: 'bakery_storage',
    target_name: item.name,
    inventory_date: item.inventory_date,
    details: `Kho Bánh [${item.name}]: Tồn đầu ${item.opening_stock}, Nhập ${item.in_stock}, Xuất L1 ${item.out_cooler_l1}, Xuất L2 ${item.out_cooler_l2} -> Tồn cuối ${closing_stock}`,
  });

  return item;
};

export const deleteBakeryStorageItem = async (id: string): Promise<void> => {
  const all = getFromLocal<BakeryStorageItem[]>(STORAGE_KEYS.BAKERY_STORAGE, []);
  const target = all.find(i => i.id === id);

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      let query = supabase.from('bakery_storage').delete();
      if (isValidUUID(id)) {
        query = query.eq('id', id);
      } else if (target) {
        query = query.eq('inventory_date', target.inventory_date).eq('name', target.name);
      }
      const { error } = await query;
      if (error) console.error('Supabase deleteBakeryStorageItem error:', error);
    } catch (e) {
      console.warn('Supabase deleteBakeryStorageItem error:', e);
    }
  }

  saveToLocal(STORAGE_KEYS.BAKERY_STORAGE, all.filter(i => i.id !== id));

  if (target) {
    await logActivity({
      action: 'DELETE',
      target_module: 'bakery_storage',
      target_name: target.name,
      inventory_date: target.inventory_date,
      details: `Xóa bánh kho trữ: ${target.name}`,
    });
  }
};

// ===================================================================
// 7. BAR BÁNH (bakery_bar) - ĐỒNG BỘ TỨC THÌ LÊN SUPABASE
// ===================================================================
export const getBakeryBar = async (date: string): Promise<BakeryBarItem[]> => {
  const supabase = getSupabaseClient();

  // 1. Luôn ưu tiên Supabase nếu có kết nối
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('bakery_bar')
        .select('*')
        .eq('inventory_date', date)
        .order('created_at', { ascending: true });

      if (!error && data && data.length > 0) {
        saveToLocal(STORAGE_KEYS.BAKERY_BAR, data);
        return data as BakeryBarItem[];
      }

      // Ngày này chưa có → lấy tồn cuối ngày hôm trước từ SUPABASE
      const prevDate = getPreviousDateString(date);
      const { data: prevData } = await supabase
        .from('bakery_bar')
        .select('*')
        .eq('inventory_date', prevDate)
        .order('created_at', { ascending: true });

      const prevItems: BakeryBarItem[] = (prevData || []) as BakeryBarItem[];

      const newItems: BakeryBarItem[] = MASTER_BAKERY_BAR.map((m) => {
        const prev = prevItems.find(p => p.name === m.name);
        const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);
        return {
          id: generateUUID(),
          inventory_date: date,
          category: m.category,
          name: m.name,
          unit: m.unit,
          opening_stock: opening,
          in_stock: 0,
          sales_morning: 0,
          sales_afternoon: 0,
          damaged: 0,
          closing_stock: opening,
          notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
          updated_by_name: 'Hệ thống tự động',
        };
      });

      const payloads = newItems.map(item => ({
        inventory_date: item.inventory_date,
        category: item.category,
        name: item.name,
        unit: item.unit,
        opening_stock: Number(item.opening_stock) || 0,
        in_stock: Number(item.in_stock) || 0,
        sales_morning: Number(item.sales_morning) || 0,
        sales_afternoon: Number(item.sales_afternoon) || 0,
        damaged: Number(item.damaged) || 0,
        notes: item.notes || '',
        updated_by_name: item.updated_by_name,
      }));

      const { data: inserted, error: insertError } = await supabase
        .from('bakery_bar')
        .upsert(payloads, { onConflict: 'inventory_date,name' })
        .select();

      if (!insertError && inserted && inserted.length > 0) {
        saveToLocal(STORAGE_KEYS.BAKERY_BAR, inserted);
        return inserted as BakeryBarItem[];
      }
    } catch (e) {
      console.warn('Supabase getBakeryBar error:', e);
    }
  }

  // 2. Fallback LocalStorage khi mất kết nối Supabase
  const all = getFromLocal<BakeryBarItem[]>(STORAGE_KEYS.BAKERY_BAR, []);
  let forDate = all.filter(item => item.inventory_date === date);

  if (forDate.length === 0) {
    const prevDate = getPreviousDateString(date);
    const prevItems = all.filter(item => item.inventory_date === prevDate);

    const newItems: BakeryBarItem[] = MASTER_BAKERY_BAR.map((m) => {
      const prev = prevItems.find(p => p.name === m.name);
      const opening = prev ? Number(prev.closing_stock) : Number(m.defaultOpening || 0);
      return {
        id: generateUUID(),
        inventory_date: date,
        category: m.category,
        name: m.name,
        unit: m.unit,
        opening_stock: opening,
        in_stock: 0,
        sales_morning: 0,
        sales_afternoon: 0,
        damaged: 0,
        closing_stock: opening,
        notes: prev ? `Tồn đầu tự động từ ngày ${prevDate}` : '',
        updated_by_name: 'Hệ thống tự động',
      };
    });

    saveToLocal(STORAGE_KEYS.BAKERY_BAR, [...all, ...newItems]);
    return newItems;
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
    Number(itemData.sales_afternoon) -
    Number(itemData.damaged || 0);
  const now = new Date().toISOString();

  let item: BakeryBarItem = {
    ...itemData,
    id: id || generateUUID(),
    closing_stock,
    updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
    updated_at: now,
    created_at: id ? undefined : now,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const payload: any = {
        inventory_date: itemData.inventory_date,
        category: itemData.category || 'Bánh',
        name: itemData.name,
        unit: itemData.unit,
        opening_stock: Number(itemData.opening_stock) || 0,
        in_stock: Number(itemData.in_stock) || 0,
        sales_morning: Number(itemData.sales_morning) || 0,
        sales_afternoon: Number(itemData.sales_afternoon) || 0,
        damaged: Number(itemData.damaged) || 0,
        notes: itemData.notes || '',
        updated_by_name: currentUser?.full_name || 'Nhân Viên Mèn & Cafe',
        updated_at: now,
      };
      if (id && isValidUUID(id)) {
        payload.id = id;
      }
      const { data, error } = await supabase
        .from('bakery_bar')
        .upsert(payload, { onConflict: 'inventory_date,name' })
        .select()
        .single();

      if (!error && data) {
        item = data as BakeryBarItem;
      } else if (error) {
        console.error('Supabase saveBakeryBarItem error:', error);
      }
    } catch (e) {
      console.warn('Supabase saveBakeryBarItem error:', e);
    }
  }

  const all = getFromLocal<BakeryBarItem[]>(STORAGE_KEYS.BAKERY_BAR, []);
  let updatedList: BakeryBarItem[];
  if (id) {
    updatedList = all.map(i => (i.id === id || (i.name === item.name && i.inventory_date === item.inventory_date)) ? { ...i, ...item } : i);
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

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      let query = supabase.from('bakery_bar').delete();
      if (isValidUUID(id)) {
        query = query.eq('id', id);
      } else if (target) {
        query = query.eq('inventory_date', target.inventory_date).eq('name', target.name);
      }
      const { error } = await query;
      if (error) console.error('Supabase deleteBakeryBarItem error:', error);
    } catch (e) {
      console.warn('Supabase deleteBakeryBarItem error:', e);
    }
  }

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
