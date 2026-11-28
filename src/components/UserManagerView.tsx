import React, { useState } from 'react';
import { User, UserRole, UserStatus } from '../types';
import {
  Users,
  UserPlus,
  Shield,
  Check,
  X,
  Lock,
  Unlock,
  Key,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  Save,
  Package,
  Wine,
  Croissant,
  Coffee,
} from 'lucide-react';

interface UserManagerViewProps {
  users: User[];
  currentUser: User | null;
  onCreateUser: (userData: Omit<User, 'id' | 'created_at'>) => Promise<void>;
  onUpdateUser: (id: string, updates: Partial<User>) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
}

export const UserManagerView: React.FC<UserManagerViewProps> = ({
  users,
  currentUser,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form states
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('staff');
  const [status, setStatus] = useState<UserStatus>('active');

  // Permissions
  const [canManageWarehouse, setCanManageWarehouse] = useState(true);
  const [canManageBar, setCanManageBar] = useState(true);
  const [canManageBakeryStorage, setCanManageBakeryStorage] = useState(true);
  const [canManageBakeryBar, setCanManageBakeryBar] = useState(true);
  const [canManageUsers, setCanManageUsers] = useState(false);
  const [canExportExcel, setCanExportExcel] = useState(true);
  const [canDeleteRecords, setCanDeleteRecords] = useState(false);

  // Reset password modal state
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordTargetUser, setPasswordTargetUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const handleOpenAdd = () => {
    setEditingUser(null);
    setUsername('');
    setFullName('');
    setPassword('');
    setRole('staff');
    setStatus('active');
    setCanManageWarehouse(true);
    setCanManageBar(true);
    setCanManageBakeryStorage(true);
    setCanManageBakeryBar(true);
    setCanManageUsers(false);
    setCanExportExcel(true);
    setCanDeleteRecords(false);
    setModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setUsername(user.username);
    setFullName(user.full_name);
    setPassword(''); // leave blank if unchanged
    setRole(user.role);
    setStatus(user.status);
    setCanManageWarehouse(user.can_manage_warehouse);
    setCanManageBar(user.can_manage_bar);
    setCanManageBakeryStorage(user.can_manage_bakery_storage);
    setCanManageBakeryBar(user.can_manage_bakery_bar);
    setCanManageUsers(user.can_manage_users);
    setCanExportExcel(user.can_export_excel);
    setCanDeleteRecords(user.can_delete_records);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !fullName.trim()) {
      alert('Vui lòng nhập tên đăng nhập và họ tên');
      return;
    }

    if (!editingUser && !password.trim()) {
      alert('Vui lòng nhập mật khẩu cho tài khoản mới');
      return;
    }

    if (editingUser) {
      const updates: Partial<User> = {
        full_name: fullName.trim(),
        role,
        status,
        can_manage_warehouse: canManageWarehouse,
        can_manage_bar: canManageBar,
        can_manage_bakery_storage: canManageBakeryStorage,
        can_manage_bakery_bar: canManageBakeryBar,
        can_manage_users: canManageUsers,
        can_export_excel: canExportExcel,
        can_delete_records: canDeleteRecords,
      };
      if (password.trim()) {
        updates.password_hash = password.trim();
      }
      await onUpdateUser(editingUser.id, updates);
    } else {
      await onCreateUser({
        username: username.trim().toLowerCase(),
        full_name: fullName.trim(),
        password_hash: password.trim(),
        role,
        status,
        can_manage_warehouse: canManageWarehouse,
        can_manage_bar: canManageBar,
        can_manage_bakery_storage: canManageBakeryStorage,
        can_manage_bakery_bar: canManageBakeryBar,
        can_manage_users: canManageUsers,
        can_export_excel: canExportExcel,
        can_delete_records: canDeleteRecords,
      });
    }

    setModalOpen(false);
  };

  const handleToggleLock = async (user: User) => {
    if (user.id === currentUser?.id) {
      alert('Không thể tự khóa tài khoản của chính mình!');
      return;
    }
    const nextStatus: UserStatus = user.status === 'active' ? 'locked' : 'active';
    await onUpdateUser(user.id, { status: nextStatus });
  };

  const handleOpenResetPassword = (user: User) => {
    setPasswordTargetUser(user);
    setNewPassword('');
    setPasswordModalOpen(true);
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTargetUser || !newPassword.trim()) return;
    await onUpdateUser(passwordTargetUser.id, { password_hash: newPassword.trim() });
    setPasswordModalOpen(false);
    alert(`Đã đổi mật khẩu cho tài khoản ${passwordTargetUser.username} thành công!`);
  };

  const activeCount = users.filter(u => u.status === 'active').length;
  const lockedCount = users.filter(u => u.status === 'locked').length;

  return (
    <div className="space-y-6">
      {/* Top Header & Stat Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <span>Quản Lý Danh Sách Tài Khoản & Phân Quyền</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Phân quyền truy cập các kho và chức năng cho từng nhân viên hệ thống
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tạo Tài Khoản Mới</span>
        </button>
      </div>

      {/* Summary counters */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="text-xs font-semibold text-slate-400 uppercase">Tổng Tài Khoản</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{users.length}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="text-xs font-semibold text-emerald-600 uppercase">Đang Hoạt Động</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{activeCount}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="text-xs font-semibold text-rose-500 uppercase">Đã Khóa</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{lockedCount}</div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4">Tài Khoản & Họ Tên</th>
                <th className="py-3.5 px-3">Vai Trò</th>
                <th className="py-3.5 px-3">Trạng Thái</th>
                <th className="py-3.5 px-4">Phân Quyền Các Kho & Chức Năng</th>
                <th className="py-3.5 px-3">Ngày Tạo</th>
                <th className="py-3.5 px-4 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(user => {
                const isCurrent = user.id === currentUser?.id;
                return (
                  <tr key={user.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold flex items-center justify-center text-sm">
                          {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <span>{user.full_name}</span>
                            {isCurrent && (
                              <span className="text-[10px] px-2 py-0.2 rounded-full bg-blue-100 text-blue-800 font-semibold">
                                Chính bạn
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 font-mono">
                            @{user.username}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-bold uppercase ${
                          user.role === 'admin'
                            ? 'bg-amber-100 text-amber-800'
                            : user.role === 'manager'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {user.role === 'admin' ? 'Quản Trị Viên' : user.role === 'manager' ? 'Quản Lý' : 'Nhân Viên'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          user.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {user.status === 'active' ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5 max-w-md">
                        {user.can_manage_warehouse && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium">
                            <Package className="w-3 h-3" /> Kho Tổng
                          </span>
                        )}
                        {user.can_manage_bar && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-xs font-medium">
                            <Wine className="w-3 h-3" /> Hàng Bar
                          </span>
                        )}
                        {user.can_manage_bakery_storage && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium">
                            <Croissant className="w-3 h-3" /> Kho Bánh
                          </span>
                        )}
                        {user.can_manage_bakery_bar && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium">
                            <Coffee className="w-3 h-3" /> Bar Bánh
                          </span>
                        )}
                        {user.can_manage_users && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-medium">
                            <Shield className="w-3 h-3" /> Phân Quyền
                          </span>
                        )}
                        {user.can_export_excel && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
                            Xuất Excel
                          </span>
                        )}
                        {user.can_delete_records && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-xs font-medium">
                            Xóa Dữ Liệu
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-xs text-slate-400">
                      {new Date(user.created_at).toLocaleDateString('vi-VN')}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(user)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                          title="Sửa thông tin & phân quyền"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenResetPassword(user)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition"
                          title="Đổi mật khẩu"
                        >
                          <Key className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleToggleLock(user)}
                          disabled={isCurrent}
                          className={`p-1.5 rounded-lg transition ${
                            isCurrent
                              ? 'opacity-30 cursor-not-allowed text-slate-300'
                              : user.status === 'active'
                              ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                              : 'text-slate-500 hover:text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={user.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                        >
                          {user.status === 'active' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                        </button>

                        {!isCurrent && (
                          <button
                            onClick={() => {
                              if (confirm(`Bạn có chắc muốn xóa tài khoản "${user.full_name}"?`)) {
                                onDeleteUser(user.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Xóa tài khoản"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingUser ? `Chỉnh Sửa Tài Khoản: ${editingUser.username}` : 'Tạo Tài Khoản Nhân Viên Mới'}
                </h3>
                <p className="text-xs text-slate-500">
                  Cấp tài khoản và tích chọn các quyền hạn tương ứng
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tên Đăng Nhập *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!!editingUser}
                    placeholder="Ví dụ: thu_kho_1"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Họ Và Tên Nhân Viên *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Nguyễn Văn A"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {editingUser ? 'Mật Khẩu Mới (để trống nếu giữ nguyên)' : 'Mật Khẩu *'}
                  </label>
                  <input
                    type="password"
                    placeholder={editingUser ? '••••••••' : 'Nhập mật khẩu...'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vai Trò Hệ Thống
                  </label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 cursor-pointer font-medium"
                  >
                    <option value="staff">Nhân Viên (Staff)</option>
                    <option value="manager">Quản Lý Ca (Manager)</option>
                    <option value="admin">Quản Trị Viên (Admin)</option>
                  </select>
                </div>
              </div>

              {/* Permissions Checklist */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Phân Quyền Chi Tiết Cho Tài Khoản
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs text-slate-700">
                  <label className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canManageWarehouse}
                      onChange={e => setCanManageWarehouse(e.target.checked)}
                      className="rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="font-medium">Quản lý Kho Tổng (NVL)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canManageBar}
                      onChange={e => setCanManageBar(e.target.checked)}
                      className="rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="font-medium">Quản lý Hàng Hóa Bar</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canManageBakeryStorage}
                      onChange={e => setCanManageBakeryStorage(e.target.checked)}
                      className="rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="font-medium">Quản lý Kho Bánh (Tủ Mát)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canManageBakeryBar}
                      onChange={e => setCanManageBakeryBar(e.target.checked)}
                      className="rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="font-medium">Quản lý Bar Bánh</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canExportExcel}
                      onChange={e => setCanExportExcel(e.target.checked)}
                      className="rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="font-medium">Xuất Báo Cáo Excel</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={canDeleteRecords}
                      onChange={e => setCanDeleteRecords(e.target.checked)}
                      className="rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="font-medium text-rose-600">Quyền Xóa Hàng Hóa</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 cursor-pointer col-span-2">
                    <input
                      type="checkbox"
                      checked={canManageUsers}
                      onChange={e => setCanManageUsers(e.target.checked)}
                      className="rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="font-medium text-indigo-700">
                      Quyền Quản Trị Viên (Tạo tài khoản & xem audit log hệ thống)
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2 text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-xl transition shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingUser ? 'Cập Nhật Tài Khoản' : 'Tạo Tài Khoản'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Reset Password Modal */}
      {passwordModalOpen && passwordTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Đổi Mật Khẩu
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Tài khoản: <span className="font-semibold text-slate-800">{passwordTargetUser.full_name}</span> ({passwordTargetUser.username})
            </p>

            <form onSubmit={handleSavePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mật Khẩu Mới *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Nhập mật khẩu mới..."
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-sm"
                >
                  Cập Nhật Mật Khẩu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
