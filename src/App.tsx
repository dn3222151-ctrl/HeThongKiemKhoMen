import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  User,
  AppModule,
  WarehouseNVLItem,
  BarNVLItem,
  BakeryStorageItem,
  BakeryBarItem,
  ActivityLog,
  LoginLog,
} from './types';
import {
  getCurrentUser,
  login,
  logout,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getWarehouseNVL,
  saveWarehouseNVLItem,
  deleteWarehouseNVLItem,
  getBarNVL,
  saveBarNVLItem,
  deleteBarNVLItem,
  getBakeryStorage,
  saveBakeryStorageItem,
  deleteBakeryStorageItem,
  getBakeryBar,
  saveBakeryBarItem,
  deleteBakeryBarItem,
  getActivityLogs,
  getLoginLogs,
  syncOpeningFromPreviousDay,
} from './services/dataService';
import { isSupabaseConnected } from './services/supabase';
import { getTodayDateString } from './data/mockSeed';
import {
  exportWarehouseNVLToExcel,
  exportBarNVLToExcel,
  exportBakeryStorageToExcel,
  exportBakeryBarToExcel,
} from './utils/excelExport';
import { exportReportToImage } from './utils/imageExport';

import { Navbar, Sidebar } from './components/Navbar';
import { DateFilterBar } from './components/DateFilterBar';
import { WarehouseNVLView } from './components/WarehouseNVLView';
import { BarNVLView } from './components/BarNVLView';
import { BakeryStorageView } from './components/BakeryStorageView';
import { BakeryBarView } from './components/BakeryBarView';
import { UserManagerView } from './components/UserManagerView';
import { ActivityLogsView, LoginLogsView } from './components/ActivityLogsView';
import { LoginScreen } from './components/LoginScreen';
import { ImagePreviewModal } from './components/ImagePreviewModal';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getCurrentUser());
  const [activeModule, setActiveModule] = useState<AppModule>('bar_nvl'); // Mặc định mở Tồn Quầy Bar
  const [inventoryDate, setInventoryDate] = useState<string>(getTodayDateString());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Data states
  const [warehouseItems, setWarehouseItems] = useState<WarehouseNVLItem[]>([]);
  const [barItems, setBarItems] = useState<BarNVLItem[]>([]);
  const [bakeryStorageItems, setBakeryStorageItems] = useState<BakeryStorageItem[]>([]);
  const [bakeryBarItems, setBakeryBarItems] = useState<BakeryBarItem[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loginLogs, setLoginLogs] = useState<LoginLog[]>([]);

  // UI state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [previewData, setPreviewData] = useState<{ url: string; filename: string; file?: File } | null>(null);
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [, setLoading] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  // Chặn nhân viên truy cập các trang quản trị / logs
  useEffect(() => {
    if (!currentUser) return;
    if (!isAdmin && ['users', 'activity_logs', 'login_logs'].includes(activeModule)) {
      setActiveModule('bar_nvl');
    }
  }, [currentUser, activeModule, isAdmin]);

  // Load data for active module and date
  const loadModuleData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeModule === 'warehouse_nvl') {
        const data = await getWarehouseNVL(inventoryDate);
        setWarehouseItems(data);
      } else if (activeModule === 'bar_nvl') {
        const data = await getBarNVL(inventoryDate);
        setBarItems(data);
      } else if (activeModule === 'bakery_storage') {
        const data = await getBakeryStorage(inventoryDate);
        setBakeryStorageItems(data);
      } else if (activeModule === 'bakery_bar') {
        const data = await getBakeryBar(inventoryDate);
        setBakeryBarItems(data);
      } else if (activeModule === 'users' && isAdmin) {
        const data = await getUsers();
        setUsersList(data);
      } else if (activeModule === 'activity_logs' && isAdmin) {
        const data = await getActivityLogs();
        setActivityLogs(data);
      } else if (activeModule === 'login_logs' && isAdmin) {
        const data = await getLoginLogs();
        setLoginLogs(data);
      }
    } catch (e) {
      console.error('Error loading module data:', e);
    } finally {
      setLoading(false);
    }
  }, [activeModule, inventoryDate, isAdmin]);

  useEffect(() => {
    if (currentUser) {
      loadModuleData();
    }
  }, [currentUser, loadModuleData]);

  // Auth Handlers
  const handleLogin = async (username: string, pass: string) => {
    const res = await login(username, pass);
    if (res.success && res.user) {
      setCurrentUser(res.user);
    }
    return res;
  };

  const handleLogout = async () => {
    await logout();
    setCurrentUser(null);
  };

  // Đồng bộ tồn đầu từ tồn cuối hôm trước
  const handleSyncPreviousDay = async () => {
    if (activeModule === 'warehouse_nvl' || activeModule === 'bar_nvl' || activeModule === 'bakery_storage' || activeModule === 'bakery_bar') {
      const count = await syncOpeningFromPreviousDay(activeModule, inventoryDate);
      alert(`Đã đồng bộ Tồn đầu cho ${count} mặt hàng theo Tồn cuối ngày hôm trước!`);
      loadModuleData();
    }
  };

  // Xuất Báo Cáo Dạng Hình Ảnh (PNG/JPEG) Để Gửi Zalo Báo Cáo
  const handleExportImage = async () => {
    let filename = '';
    let mod: 'warehouse_nvl' | 'bar_nvl' | 'bakery_storage' | 'bakery_bar' = 'bar_nvl';

    if (activeModule === 'warehouse_nvl') {
      filename = `BaoCao_TonKhoTong_${inventoryDate}.png`;
      mod = 'warehouse_nvl';
    } else if (activeModule === 'bar_nvl') {
      filename = `BaoCao_TonQuayBar_${inventoryDate}.png`;
      mod = 'bar_nvl';
    } else if (activeModule === 'bakery_storage') {
      filename = `BaoCao_TonKhoBanh_${inventoryDate}.png`;
      mod = 'bakery_storage';
    } else if (activeModule === 'bakery_bar') {
      filename = `BaoCao_BarBanh_${inventoryDate}.png`;
      mod = 'bakery_bar';
    }

    setIsExportingImage(true);
    try {
      const result = await exportReportToImage('report-paper-container', filename, mod, inventoryDate);
      if (result.success && result.blobUrl) {
        setPreviewData({
          url: result.blobUrl,
          filename: result.filename,
          file: result.file,
        });
      }
    } finally {
      setIsExportingImage(false);
    }
  };

  // Xuất Excel dự phòng
  const handleExportExcel = async () => {
    const exporterName = currentUser?.full_name || 'Nhân Viên Mèn & Cafe';
    if (activeModule === 'warehouse_nvl') {
      await exportWarehouseNVLToExcel(warehouseItems, inventoryDate, exporterName);
    } else if (activeModule === 'bar_nvl') {
      await exportBarNVLToExcel(barItems, inventoryDate, exporterName);
    } else if (activeModule === 'bakery_storage') {
      await exportBakeryStorageToExcel(bakeryStorageItems, inventoryDate, exporterName);
    } else if (activeModule === 'bakery_bar') {
      await exportBakeryBarToExcel(bakeryBarItems, inventoryDate, exporterName);
    }
  };

  // Warehouse NVL CRUD
  const handleSaveWarehouseItem = async (
    itemData: Omit<WarehouseNVLItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
    id?: string
  ) => {
    await saveWarehouseNVLItem(itemData, id);
    loadModuleData();
  };

  const handleDeleteWarehouseItem = async (id: string) => {
    if (!isAdmin) {
      alert('Chỉ tài khoản Quản trị viên (Admin) mới có quyền xóa mặt hàng!');
      return;
    }
    await deleteWarehouseNVLItem(id);
    loadModuleData();
  };

  // Bar NVL CRUD
  const handleSaveBarItem = async (
    itemData: Omit<BarNVLItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
    id?: string
  ) => {
    await saveBarNVLItem(itemData, id);
    loadModuleData();
  };

  const handleDeleteBarItem = async (id: string) => {
    if (!isAdmin) {
      alert('Chỉ tài khoản Quản trị viên (Admin) mới có quyền xóa mặt hàng!');
      return;
    }
    await deleteBarNVLItem(id);
    loadModuleData();
  };

  // Bakery Storage CRUD
  const handleSaveBakeryStorageItem = async (
    itemData: Omit<BakeryStorageItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
    id?: string
  ) => {
    await saveBakeryStorageItem(itemData, id);
    loadModuleData();
  };

  const handleDeleteBakeryStorageItem = async (id: string) => {
    if (!isAdmin) {
      alert('Chỉ tài khoản Quản trị viên (Admin) mới có quyền xóa mặt hàng!');
      return;
    }
    await deleteBakeryStorageItem(id);
    loadModuleData();
  };

  // Bakery Bar CRUD
  const handleSaveBakeryBarItem = async (
    itemData: Omit<BakeryBarItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>,
    id?: string
  ) => {
    await saveBakeryBarItem(itemData, id);
    loadModuleData();
  };

  const handleDeleteBakeryBarItem = async (id: string) => {
    if (!isAdmin) {
      alert('Chỉ tài khoản Quản trị viên (Admin) mới có quyền xóa mặt hàng!');
      return;
    }
    await deleteBakeryBarItem(id);
    loadModuleData();
  };

  // User Management
  const handleCreateUser = async (userData: Omit<User, 'id' | 'created_at'>) => {
    await createUser(userData);
    loadModuleData();
  };

  const handleUpdateUser = async (id: string, updates: Partial<User>) => {
    await updateUser(id, updates);
    loadModuleData();
  };

  const handleDeleteUser = async (id: string) => {
    await deleteUser(id);
    loadModuleData();
  };

  // Calculate filtered items & categories for currently active inventory module
  const { currentCategories, filteredItems, moduleTitle } = useMemo(() => {
    let cats: string[] = [];
    let items: any[] = [];
    let title = '';

    if (activeModule === 'warehouse_nvl') {
      title = 'Tồn Kho Tổng (Nguyên Vật Liệu)';
      cats = Array.from(new Set(warehouseItems.map(i => i.category))).filter(Boolean);
      items = warehouseItems.filter(i => {
        const matchesCategory = selectedCategory === 'ALL' || i.category === selectedCategory;
        const matchesSearch =
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      });
    } else if (activeModule === 'bar_nvl') {
      title = 'Tồn Quầy Bar';
      cats = Array.from(new Set(barItems.map(i => i.category))).filter(Boolean);
      items = barItems.filter(i => {
        const matchesCategory = selectedCategory === 'ALL' || i.category === selectedCategory;
        const matchesSearch =
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      });
    } else if (activeModule === 'bakery_storage') {
      title = 'Tồn Kho Bánh (Kho Trữ & Tủ Mát)';
      cats = Array.from(new Set(bakeryStorageItems.map(i => i.category))).filter(Boolean);
      items = bakeryStorageItems.filter(i => {
        const matchesCategory = selectedCategory === 'ALL' || i.category === selectedCategory;
        const matchesSearch =
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      });
    } else if (activeModule === 'bakery_bar') {
      title = 'Bar Bánh (Báo Cáo Xuất Nhập Bán Bánh Hàng Ngày)';
      cats = Array.from(new Set(bakeryBarItems.map(i => i.category))).filter(Boolean);
      items = bakeryBarItems.filter(i => {
        const matchesCategory = selectedCategory === 'ALL' || i.category === selectedCategory;
        const matchesSearch =
          i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.category.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      });
    }

    return { currentCategories: cats, filteredItems: items, moduleTitle: title };
  }, [
    activeModule,
    warehouseItems,
    barItems,
    bakeryStorageItems,
    bakeryBarItems,
    searchQuery,
    selectedCategory,
  ]);

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const isInventoryModule = ['warehouse_nvl', 'bar_nvl', 'bakery_storage', 'bakery_bar'].includes(
    activeModule
  );

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        activeModule={activeModule}
        onToggleMobileMenu={() => setMobileMenuOpen(prev => !prev)}
        mobileMenuOpen={mobileMenuOpen}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Left Sidebar */}
        <Sidebar
          activeModule={activeModule}
          onSelectModule={mod => {
            setActiveModule(mod);
            setSearchQuery('');
            setSelectedCategory('ALL');
          }}
          currentUser={currentUser}
          mobileMenuOpen={mobileMenuOpen}
          onCloseMobileMenu={() => setMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 min-w-0">
          {/* Inventory Date and Actions Bar */}
          {isInventoryModule && (
            <DateFilterBar
              currentDate={inventoryDate}
              onDateChange={date => {
                setInventoryDate(date);
              }}
              categories={currentCategories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onAddItem={() => setAddModalOpen(true)}
              onExportImage={handleExportImage}
              onExportExcel={handleExportExcel}
              onRollover={handleSyncPreviousDay}
              canExport={currentUser.can_export_excel}
              canAdd={true}
              moduleTitle={moduleTitle}
              isExportingImage={isExportingImage}
            />
          )}

          {/* Module Views */}
          {activeModule === 'warehouse_nvl' && (
            <WarehouseNVLView
              items={filteredItems as WarehouseNVLItem[]}
              onSaveItem={handleSaveWarehouseItem}
              onDeleteItem={handleDeleteWarehouseItem}
              canDelete={currentUser.can_delete_records}
              isAdmin={isAdmin}
              inventoryDate={inventoryDate}
              isAddModalOpen={addModalOpen}
              onCloseAddModal={() => setAddModalOpen(false)}
            />
          )}

          {activeModule === 'bar_nvl' && (
            <BarNVLView
              items={filteredItems as BarNVLItem[]}
              onSaveItem={handleSaveBarItem}
              onDeleteItem={handleDeleteBarItem}
              canDelete={currentUser.can_delete_records}
              isAdmin={isAdmin}
              inventoryDate={inventoryDate}
              isAddModalOpen={addModalOpen}
              onCloseAddModal={() => setAddModalOpen(false)}
            />
          )}

          {activeModule === 'bakery_storage' && (
            <BakeryStorageView
              items={filteredItems as BakeryStorageItem[]}
              onSaveItem={handleSaveBakeryStorageItem}
              onDeleteItem={handleDeleteBakeryStorageItem}
              canDelete={currentUser.can_delete_records}
              isAdmin={isAdmin}
              inventoryDate={inventoryDate}
              isAddModalOpen={addModalOpen}
              onCloseAddModal={() => setAddModalOpen(false)}
            />
          )}

          {activeModule === 'bakery_bar' && (
            <BakeryBarView
              items={filteredItems as BakeryBarItem[]}
              onSaveItem={handleSaveBakeryBarItem}
              onDeleteItem={handleDeleteBakeryBarItem}
              canDelete={currentUser.can_delete_records}
              isAdmin={isAdmin}
              inventoryDate={inventoryDate}
              isAddModalOpen={addModalOpen}
              onCloseAddModal={() => setAddModalOpen(false)}
            />
          )}

          {/* Chỉ hiển thị cho Admin */}
          {activeModule === 'users' && isAdmin && (
            <UserManagerView
              users={usersList}
              currentUser={currentUser}
              onCreateUser={handleCreateUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {activeModule === 'activity_logs' && isAdmin && (
            <ActivityLogsView logs={activityLogs} />
          )}

          {activeModule === 'login_logs' && isAdmin && (
            <LoginLogsView logs={loginLogs} />
          )}
        </main>
      </div>

      {/* Modal Xem & Lưu ảnh dành cho iPhone / Desktop */}
      {previewData && (
        <ImagePreviewModal
          isOpen={Boolean(previewData)}
          onClose={() => setPreviewData(null)}
          imageUrl={previewData.url}
          filename={previewData.filename}
          file={previewData.file}
        />
      )}
    </div>
  );
}

export default App;
