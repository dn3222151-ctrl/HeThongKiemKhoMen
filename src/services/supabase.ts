import { createClient, SupabaseClient } from '@supabase/supabase-js';

const STORAGE_KEY = 'kiemkho_supabase_config';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

let cachedClient: SupabaseClient | null = null;

export const getSupabaseConfig = (): SupabaseConfig | null => {
  // Ưu tiên đọc biến môi trường (Vercel / .env)
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (envUrl && envKey && !envUrl.includes('your-project-id')) {
    return { url: envUrl.trim(), anonKey: envKey.trim() };
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Lỗi đọc cấu hình Supabase từ localStorage:', e);
  }

  return null;
};

export const setSupabaseConfig = (url: string, anonKey: string): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ url, anonKey }));
  cachedClient = null; // Reset cache so next call creates new client
};

export const clearSupabaseConfig = (): void => {
  localStorage.removeItem(STORAGE_KEY);
  cachedClient = null;
};

export const getSupabaseClient = (): SupabaseClient | null => {
  if (cachedClient) return cachedClient;

  const config = getSupabaseConfig();
  if (!config || !config.url || !config.anonKey) {
    return null;
  }

  try {
    cachedClient = createClient(config.url, config.anonKey, {
      auth: { persistSession: false },
    });
    return cachedClient;
  } catch (e) {
    console.error('Không thể khởi tạo Supabase Client:', e);
    return null;
  }
};

export const isSupabaseConnected = (): boolean => {
  return getSupabaseConfig() !== null;
};

export const testSupabaseConnection = async (
  url?: string,
  anonKey?: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const testUrl = url || getSupabaseConfig()?.url;
    const testKey = anonKey || getSupabaseConfig()?.anonKey;

    if (!testUrl || !testKey) {
      return { success: false, message: 'Chưa cấu hình URL và API Anon Key của Supabase' };
    }

    const testClient = createClient(testUrl, testKey, {
      auth: { persistSession: false },
    });

    // Test a simple query to system_users or check health
    const { error } = await testClient.from('system_users').select('count', { count: 'exact', head: true });
    
    if (error) {
      return { success: false, message: `Lỗi kết nối Supabase: ${error.message}` };
    }

    return { success: true, message: 'Kết nối cơ sở dữ liệu Supabase thành công!' };
  } catch (err: any) {
    return { success: false, message: `Lỗi kết nối: ${err.message || 'Không thể liên lạc máy chủ'}` };
  }
};
