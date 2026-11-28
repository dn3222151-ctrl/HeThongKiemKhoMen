import React from 'react';
import { User, AppModule } from '../types';
import {
  Package,
  Wine,
  Croissant,
  Coffee,
  Users,
  ClipboardList,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Store,
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  onLogout: () => void;
  activeModule: AppModule;
  onToggleMobileMenu: () => void;
  mobileMenuOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  onToggleMobileMenu,
  mobileMenuOpen,
}) => {
  return (
    <header className="bg-[#284935] text-white border-b border-[#1f3b2a] sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 rounded-lg text-emerald-100 hover:text-white hover:bg-[#1f3b2a] transition cursor-pointer"
              title="Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Mèn Logo"
                className="w-10 h-10 rounded-xl object-cover shadow-md border border-[#3f6d50]"
              />
              <div>
                <span className="text-base sm:text-lg font-black tracking-tight text-[#FAF6F0] block leading-tight">
                  Mèn &Cafe
                </span>
                <span className="text-[11px] text-[#C6DFC9] block font-medium flex items-center gap-1">
                  <Store className="w-3 h-3 text-[#E8D8C4]" /> Cửa Hàng Số 2 - Quản Lý & Kiểm Kê Kho
                </span>
              </div>
            </div>
          </div>

          {/* Right: User info */}
          <div className="flex items-center gap-3">
            {currentUser && (
              <div className="flex items-center gap-2.5 pl-2 border-l border-[#3a6349]">
                <div className="w-8 h-8 rounded-full bg-[#1e3828] flex items-center justify-center text-[#E8D8C4] font-semibold text-sm border border-[#3a6349]">
                  {currentUser.full_name ? currentUser.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden lg:block text-left">
                  <div className="text-xs font-semibold text-[#FAF6F0] leading-tight">
                    {currentUser.full_name}
                  </div>
                  <div className="text-[10px] text-[#C6DFC9]">
                    {currentUser.role === 'admin' ? (
                      <span className="text-[#E8D8C4] font-bold">Quản Trị Viên</span>
                    ) : (
                      <span className="text-emerald-100">Nhân Viên</span>
                    )}
                  </div>
                </div>

                <button
                  onClick={onLogout}
                  className="p-1.5 rounded-lg text-emerald-100 hover:text-rose-300 hover:bg-[#1f3b2a] transition ml-1 cursor-pointer"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

interface SidebarProps {
  activeModule: AppModule;
  onSelectModule: (module: AppModule) => void;
  currentUser: User | null;
  mobileMenuOpen: boolean;
  onCloseMobileMenu: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  currentUser,
  mobileMenuOpen,
  onCloseMobileMenu,
}) => {
  const isAdmin = currentUser?.role === 'admin';

  // Tất cả nhân viên đều hiển thị hết 4 kho!
  const navItems = [
    {
      id: 'warehouse_nvl' as AppModule,
      label: 'Kiểm Kho Tổng NVL',
      sublabel: 'Tồn đầu, Nhập, Xuất, Tồn cuối',
      icon: Package,
      visible: true,
    },
    {
      id: 'bar_nvl' as AppModule,
      label: 'Tồn Quầy Bar',
      sublabel: 'Cà phê, Trà, Bột, Sữa, Syrup',
      icon: Wine,
      visible: true,
    },
    {
      id: 'bakery_storage' as AppModule,
      label: 'Kiểm Kho Bánh',
      sublabel: 'Xuất tủ mát L1, L2 kèm giờ',
      icon: Croissant,
      visible: true,
    },
    {
      id: 'bakery_bar' as AppModule,
      label: 'Kiểm Bar Bánh',
      sublabel: 'Số lượng bán ca sáng & chiều',
      icon: Coffee,
      visible: true,
    },
  ];

  // Chỉ Admin mới được xem Quản lý tài khoản và các Log!
  const adminItems = [
    {
      id: 'users' as AppModule,
      label: 'Quản Lý Tài Khoản',
      sublabel: 'Tạo tài khoản & phân quyền',
      icon: Users,
      visible: isAdmin,
    },
    {
      id: 'activity_logs' as AppModule,
      label: 'Nhật Ký Nhập Liệu (Audit)',
      sublabel: 'Ai nhập & ai thay đổi gì',
      icon: ClipboardList,
      visible: isAdmin,
    },
    {
      id: 'login_logs' as AppModule,
      label: 'Nhật Ký Đăng Nhập',
      sublabel: 'Lịch sử truy cập hệ thống',
      icon: ShieldCheck,
      visible: isAdmin,
    },
  ];

  const handleSelect = (id: AppModule) => {
    onSelectModule(id);
    onCloseMobileMenu();
  };

  return (
    <>
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
          onClick={onCloseMobileMenu}
        />
      )}

      <aside
        className={`fixed md:sticky top-16 left-0 h-[calc(100vh-4rem)] w-72 bg-white border-r border-slate-200 z-30 flex flex-col justify-between transition-transform duration-200 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          } overflow-y-auto`}
      >
        <div className="p-4 space-y-6">
          {/* Main 4 Warehouses Group */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2 flex items-center justify-between">
              <span>Danh Sách 4 Kho Kiểm Kê</span>

            </div>
            <div className="space-y-1">
              {navItems
                .filter(item => item.visible)
                .map(item => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left transition font-medium cursor-pointer ${isActive
                        ? 'bg-[#284935] text-[#FAF6F0] shadow-sm'
                        : 'text-slate-700 hover:bg-[#f0f5f2] hover:text-[#284935]'
                        }`}
                    >
                      <div
                        className={`p-2 rounded-lg mt-0.5 ${isActive ? 'bg-[#1b3524] text-[#E8D8C4]' : 'bg-slate-100 text-slate-600'
                          }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate leading-snug">{item.label}</div>
                        <div
                          className={`text-xs truncate ${isActive ? 'text-[#C6DFC9]' : 'text-slate-400'
                            }`}
                        >
                          {item.sublabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Admin Group - ONLY VISIBLE TO ADMIN */}
          {isAdmin && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-black px-3 mb-2 flex items-center gap-1.5">
                <span>Quản Trị & Audit Log (Chỉ Admin)</span>
              </div>
              <div className="space-y-1">
                {adminItems
                  .filter(item => item.visible)
                  .map(item => {
                    const Icon = item.icon;
                    const isActive = activeModule === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left transition font-medium cursor-pointer ${isActive
                          ? 'bg-[#284935] text-[#FAF6F0] shadow-sm'
                          : 'text-slate-700 hover:bg-[#f0f5f2] hover:text-[#284935]'
                          }`}
                      >
                        <div
                          className={`p-2 rounded-lg mt-0.5 ${isActive ? 'bg-[#1b3524] text-[#E8D8C4]' : 'bg-slate-100 text-slate-600'
                            }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold truncate leading-snug">{item.label}</div>
                          <div
                            className={`text-xs truncate ${isActive ? 'text-[#C6DFC9]' : 'text-slate-400'
                              }`}
                          >
                            {item.sublabel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Store Info */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="text-xs font-bold text-slate-800">
            Mèn &Cafe Phan Đình Phùng
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            TPhần mềm được phát triển bởi Nguyễn Dũng
          </div>
        </div>
      </aside>
    </>
  );
};
