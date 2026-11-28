import React, { useState } from 'react';
import { ActivityLog } from '../types';
import {
  ClipboardList,
  Search,
  Filter,
  Calendar,
  User,
  PlusCircle,
  Edit3,
  Trash2,
  FileSpreadsheet,
  Clock,
  ArrowRight,
} from 'lucide-react';

interface ActivityLogsViewProps {
  logs: ActivityLog[];
}

export const ActivityLogsView: React.FC<ActivityLogsViewProps> = ({ logs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModule, setFilterModule] = useState('ALL');
  const [filterAction, setFilterAction] = useState('ALL');

  const filteredLogs = logs.filter(log => {
    const matchSearch =
      log.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.target_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase());

    const matchModule = filterModule === 'ALL' || log.target_module === filterModule;
    const matchAction = filterAction === 'ALL' || log.action === filterAction;

    return matchSearch && matchModule && matchAction;
  });

  const getModuleBadge = (mod: string) => {
    switch (mod) {
      case 'warehouse_nvl':
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">Kho Tổng NVL</span>;
      case 'bar_nvl':
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">Hàng Hóa Bar</span>;
      case 'bakery_storage':
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">Kho Bánh (Tủ Trữ)</span>;
      case 'bakery_bar':
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">Bar Bánh</span>;
      case 'user':
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">Tài Khoản</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700">{mod}</span>;
    }
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREATE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <PlusCircle className="w-3 h-3" /> Thêm Mới
          </span>
        );
      case 'UPDATE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
            <Edit3 className="w-3 h-3" /> Cập Nhật
          </span>
        );
      case 'DELETE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            <Trash2 className="w-3 h-3" /> Xóa Bỏ
          </span>
        );
      case 'EXPORT_EXCEL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <FileSpreadsheet className="w-3 h-3" /> Xuất Excel
          </span>
        );
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">{action}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-blue-600" />
            <span>Nhật Ký Cập Nhật Nhập Liệu & Thao Tác (Audit Log)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Ghi nhận tự động chi tiết mọi lượt thêm, sửa, xóa, xuất Excel: ai thực hiện, lúc mấy giờ, nội dung thay đổi
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 self-start md:self-auto">
          Tổng cộng: <strong className="text-slate-900">{filteredLogs.length}</strong> nhật ký
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo nhân viên, mặt hàng hoặc nội dung thay đổi..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={filterModule}
            onChange={e => setFilterModule(e.target.value)}
            className="w-full md:w-44 py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 cursor-pointer"
          >
            <option value="ALL">Tất cả phân hệ</option>
            <option value="warehouse_nvl">Kho Tổng NVL</option>
            <option value="bar_nvl">Hàng Hóa Bar</option>
            <option value="bakery_storage">Kho Bánh</option>
            <option value="bakery_bar">Bar Bánh</option>
            <option value="user">Tài Khoản Nhân Viên</option>
          </select>

          <select
            value={filterAction}
            onChange={e => setFilterAction(e.target.value)}
            className="w-full md:w-40 py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 cursor-pointer"
          >
            <option value="ALL">Tất cả hành động</option>
            <option value="CREATE">Thêm mới</option>
            <option value="UPDATE">Cập nhật</option>
            <option value="DELETE">Xóa</option>
            <option value="EXPORT_EXCEL">Xuất Excel</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4 w-44">Thời Gian</th>
                <th className="py-3.5 px-4">Nhân Viên Thực Hiện</th>
                <th className="py-3.5 px-3">Hành Động</th>
                <th className="py-3.5 px-3">Phân Hệ</th>
                <th className="py-3.5 px-4">Đối Tượng / Mặt Hàng</th>
                <th className="py-3.5 px-4">Chi Tiết Cập Nhật / Ghi Nhận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Không tìm thấy bản ghi nhật ký nào phù hợp với bộ lọc
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const dateObj = new Date(log.created_at);
                  const formattedTime = dateObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                  const formattedDate = dateObj.toLocaleDateString('vi-VN');

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs text-slate-800 font-semibold flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formattedTime}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 pl-5">
                          {formattedDate}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 text-xs">
                          {log.full_name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          @{log.username}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        {getActionBadge(log.action)}
                      </td>

                      <td className="py-3.5 px-3">
                        {getModuleBadge(log.target_module)}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800 text-xs">
                        {log.target_name}
                        {log.inventory_date && (
                          <span className="block text-[11px] text-slate-400 font-normal">
                            Ngày kiểm kê: {log.inventory_date}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600 leading-relaxed font-mono bg-slate-50/50">
                        {log.details}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface LoginLogsViewProps {
  logs: any[];
}

export const LoginLogsView: React.FC<LoginLogsViewProps> = ({ logs }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Nhật Ký Đăng Nhập Hệ Thống</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Lịch sử truy cập tài khoản, trạng thái đăng nhập và thông tin thiết bị
          </p>
        </div>
        <div className="text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
          Tổng lượt: <strong>{logs.length}</strong>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs uppercase tracking-wider">
              <th className="py-3.5 px-4">Thời Gian</th>
              <th className="py-3.5 px-4">Nhân Viên</th>
              <th className="py-3.5 px-3">Tài Khoản</th>
              <th className="py-3.5 px-3">Trạng Thái</th>
              <th className="py-3.5 px-4">Thiết Bị / Trình Duyệt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-slate-50/70 transition">
                <td className="py-3.5 px-4 text-xs font-mono text-slate-700">
                  {new Date(log.created_at).toLocaleString('vi-VN')}
                </td>
                <td className="py-3.5 px-4 font-semibold text-slate-900 text-xs">
                  {log.full_name}
                </td>
                <td className="py-3.5 px-3 text-xs font-mono text-slate-500">
                  @{log.username}
                </td>
                <td className="py-3.5 px-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      log.status === 'success'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                    {log.status === 'success' ? 'Thành công' : 'Thất bại'}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-500 truncate max-w-xs">
                  {log.device_info || 'Trình duyệt web'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
