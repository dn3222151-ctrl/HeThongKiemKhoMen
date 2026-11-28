import React from 'react';
import {
  Calendar,
  Camera,
  FileSpreadsheet,
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { getTodayDateString } from '../data/mockSeed';

interface DateFilterBarProps {
  currentDate: string;
  onDateChange: (date: string) => void;
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAddItem: () => void;
  onExportImage: () => void;
  onExportExcel?: () => void;
  onRollover?: () => void;
  canExport: boolean;
  canAdd: boolean;
  moduleTitle: string;
  isExportingImage?: boolean;
}

export const DateFilterBar: React.FC<DateFilterBarProps> = ({
  currentDate,
  onDateChange,
  categories,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onAddItem,
  onExportImage,
  onExportExcel,
  onRollover,
  canExport,
  canAdd,
  moduleTitle,
  isExportingImage = false,
}) => {
  const today = getTodayDateString();

  const handlePrevDay = () => {
    const [y, m, d] = currentDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() - 1);
    const yr = date.getFullYear();
    const mo = String(date.getMonth() + 1).padStart(2, '0');
    const da = String(date.getDate()).padStart(2, '0');
    onDateChange(`${yr}-${mo}-${da}`);
  };

  const handleNextDay = () => {
    const [y, m, d] = currentDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    date.setDate(date.getDate() + 1);
    const yr = date.getFullYear();
    const mo = String(date.getMonth() + 1).padStart(2, '0');
    const da = String(date.getDate()).padStart(2, '0');
    onDateChange(`${yr}-${mo}-${da}`);
  };

  const isToday = currentDate === today;

  return (
    <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200 shadow-xs mb-4 space-y-3">
      {/* Top Header: Title & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <span>{moduleTitle}</span>
            {isToday && (
              <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                Hôm nay
              </span>
            )}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tự động gối đầu tồn cuối hôm trước làm tồn đầu hôm nay • Nhập số trực tiếp trên bảng
          </p>
        </div>

        {/* Date Selector & Navigation & Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Date Picker */}
          <div className="flex items-center bg-slate-50 rounded-lg border border-slate-200 px-1 py-0.5">
            <button
              onClick={handlePrevDay}
              className="p-1 rounded text-slate-500 hover:text-slate-900 transition cursor-pointer"
              title="Ngày trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 px-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="date"
                value={currentDate}
                onChange={e => e.target.value && onDateChange(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              />
            </div>

            <button
              onClick={handleNextDay}
              className="p-1 rounded text-slate-500 hover:text-slate-900 transition cursor-pointer"
              title="Ngày sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {!isToday && (
            <button
              onClick={() => onDateChange(today)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
            >
              Hôm nay
            </button>
          )}

          {/* Sync Opening Stock Button */}
          {onRollover && (
            <button
              onClick={onRollover}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
              title="Lấy lại tồn cuối hôm trước làm tồn đầu hôm nay nếu có thay đổi"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lấy Tồn Hôm Trước</span>
            </button>
          )}

          {/* PRIMARY BUTTON: TẢI ẢNH BÁO CÁO (Thay vì Excel, xuất dạng hình ảnh để gửi Zalo) */}
          {canExport && (
            <button
              onClick={onExportImage}
              disabled={isExportingImage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#284935] text-[#FAF6F0] hover:bg-[#1e3828] transition shadow-sm cursor-pointer active:scale-95 disabled:opacity-75"
              title="Tải ảnh toàn bộ bảng kiểm kê để gửi Zalo/báo cáo"
            >
              {isExportingImage ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#E8D8C4]" />
                  <span>Đang Tạo Ảnh...</span>
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5 text-[#E8D8C4]" />
                  <span>Tải Ảnh Báo Cáo</span>
                </>
              )}
            </button>
          )}

          {/* Secondary: Xuất Excel (nếu cần sao lưu) */}
          {canExport && onExportExcel && (
            <button
              onClick={onExportExcel}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 transition cursor-pointer"
              title="Xuất file Excel để lưu trữ"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Excel</span>
            </button>
          )}

          {/* Add Item Button */}
          {canAdd && (
            <button
              onClick={onAddItem}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 transition cursor-pointer"
              title="Thêm mặt hàng mới vào danh mục"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm Hàng</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Filter: Search & Category Filter */}
      <div className="flex flex-col sm:flex-row items-center gap-2 pt-2 border-t border-slate-100">
        <div className="relative flex-1 w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên mặt hàng hoặc nhóm..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 transition"
          />
        </div>

        {categories.length > 0 && (
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={e => onCategoryChange(e.target.value)}
              className="w-full sm:w-44 py-1.5 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 transition cursor-pointer text-slate-700 font-medium"
            >
              <option value="ALL">Tất cả nhóm ({categories.length})</option>
              {categories.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
};
