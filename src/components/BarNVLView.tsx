import React, { useState, useMemo } from 'react';
import { BarNVLItem } from '../types';
import { Edit3, Trash2, X, Save } from 'lucide-react';
import { MASTER_BAR_NVL } from '../data/mockSeed';

interface BarNVLViewProps {
  items: BarNVLItem[];
  onSaveItem: (item: Omit<BarNVLItem, 'id' | 'created_at' | 'updated_at'>, id?: string) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  canDelete: boolean;
  isAdmin: boolean;
  inventoryDate: string;
  isAddModalOpen?: boolean;
  onCloseAddModal?: () => void;
}

export const BarNVLView: React.FC<BarNVLViewProps> = ({
  items,
  onSaveItem,
  onDeleteItem,
  isAdmin,
  inventoryDate,
  isAddModalOpen = false,
  onCloseAddModal,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BarNVLItem | null>(null);

  // Form states for modal
  const [category, setCategory] = useState('');
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('kg');
  const [openingStock, setOpeningStock] = useState<number>(0);
  const [inStock, setInStock] = useState<number>(0);
  const [outStock, setOutStock] = useState<number>(0);
  const [transferOut, setTransferOut] = useState<number>(0);
  const [damaged, setDamaged] = useState<number>(0);
  const [closingStock, setClosingStock] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [exportTime, setExportTime] = useState(() =>
    new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  );

  React.useEffect(() => {
    const timer = setInterval(() => {
      setExportTime(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    if (isAddModalOpen) {
      handleOpenAdd();
    }
  }, [isAddModalOpen]);

  // -----------------------------------------------------------------------
  // Sắp xếp items theo đúng thứ tự danh mục gốc (MASTER_BAR_NVL)
  // Items không trong danh mục gốc sẽ được xếp cuối cùng
  // -----------------------------------------------------------------------
  const sortedItems = useMemo(() => {
    const masterOrder = MASTER_BAR_NVL.map(m => m.name);
    return [...items].sort((a, b) => {
      const idxA = masterOrder.indexOf(a.name);
      const idxB = masterOrder.indexOf(b.name);
      if (idxA === -1 && idxB === -1) return a.name.localeCompare(b.name);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [items]);

  // Group items by category - giữ đúng thứ tự sau khi sắp xếp
  const groupedData = useMemo(() => {
    const map = new Map<string, BarNVLItem[]>();
    sortedItems.forEach(item => {
      const cat = item.category || 'KHÁC';
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat)!.push(item);
    });
    return Array.from(map.entries());
  }, [sortedItems]);

  // Statistics
  const totalOpening = sortedItems.reduce((acc, i) => acc + (Number(i.opening_stock) || 0), 0);
  const totalIn = sortedItems.reduce((acc, i) => acc + (Number(i.in_stock) || 0), 0);
  const totalOut = sortedItems.reduce((acc, i) => acc + (Number(i.out_stock) || 0), 0);
  const totalTransfer = sortedItems.reduce((acc, i) => acc + (Number(i.transfer_out) || 0), 0);
  const totalDamaged = sortedItems.reduce((acc, i) => acc + (Number(i.damaged) || 0), 0);
  const totalClosing = sortedItems.reduce((acc, i) => acc + (Number(i.closing_stock) || 0), 0);
  const totalUsed = sortedItems.reduce((acc, i) => {
    const used = Number(i.opening_stock) + Number(i.in_stock) - Number(i.out_stock) - Number(i.transfer_out || 0) - Number(i.damaged || 0) - Number(i.closing_stock);
    return acc + Math.max(0, used);
  }, 0);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setCategory('TRÀ');
    setName('');
    setUnit('kg');
    setOpeningStock(0);
    setInStock(0);
    setOutStock(0);
    setTransferOut(0);
    setDamaged(0);
    setClosingStock(0);
    setNotes('');
    setModalOpen(true);
  };

  const handleOpenEdit = (item: BarNVLItem) => {
    setEditingItem(item);
    setCategory(item.category);
    setName(item.name);
    setUnit(item.unit);
    setOpeningStock(Number(item.opening_stock) || 0);
    setInStock(Number(item.in_stock) || 0);
    setOutStock(Number(item.out_stock) || 0);
    setTransferOut(Number(item.transfer_out) || 0);
    setDamaged(Number(item.damaged) || 0);
    setClosingStock(Number(item.closing_stock) || 0);
    setNotes(item.notes || '');
    setModalOpen(true);
  };

  const handleClose = () => {
    setModalOpen(false);
    onCloseAddModal?.();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Vui lòng nhập tên nguyên vật liệu');
      return;
    }

    await onSaveItem(
      {
        inventory_date: inventoryDate,
        category: category.trim() || 'KHÁC',
        name: name.trim(),
        unit: unit.trim() || 'kg',
        opening_stock: Number(openingStock) || 0,
        in_stock: Number(inStock) || 0,
        out_stock: Number(outStock) || 0,
        transfer_out: Number(transferOut) || 0,
        damaged: Number(damaged) || 0,
        closing_stock: Number(closingStock) || 0,
        notes: notes.trim(),
      },
      editingItem ? editingItem.id : undefined
    );

    handleClose();
  };

  // Inline Fast Editing - gửi toàn bộ item hiện tại + field được thay đổi
  const handleInlineChange = async (
    item: BarNVLItem,
    field: 'opening_stock' | 'in_stock' | 'out_stock' | 'transfer_out' | 'damaged' | 'closing_stock' | 'notes',
    value: any
  ) => {
    const updated: Omit<BarNVLItem, 'id' | 'created_at' | 'updated_at'> = {
      inventory_date: item.inventory_date,
      category: item.category,
      name: item.name,
      unit: item.unit,
      opening_stock: field === 'opening_stock' ? parseFloat(value) || 0 : Number(item.opening_stock) || 0,
      in_stock: field === 'in_stock' ? parseFloat(value) || 0 : Number(item.in_stock) || 0,
      out_stock: field === 'out_stock' ? parseFloat(value) || 0 : Number(item.out_stock) || 0,
      transfer_out: field === 'transfer_out' ? parseFloat(value) || 0 : Number(item.transfer_out) || 0,
      damaged: field === 'damaged' ? parseFloat(value) || 0 : Number(item.damaged) || 0,
      closing_stock: field === 'closing_stock' ? parseFloat(value) || 0 : Number(item.closing_stock) || 0,
      notes: field === 'notes' ? value : item.notes || '',
    };
    await onSaveItem(updated, item.id);
  };

  let globalIndex = 0;

  return (
    <div className="space-y-4">
      {/* Khung báo cáo chính dùng để xuất ảnh chất lượng cao */}
      <div
        id="report-paper-container"
        className="bg-white rounded-lg p-5 sm:p-7 border border-[#cbd5e1] shadow-xs"
      >
        {/* Header Title */}
        <div className="text-center mb-4">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#2c3e50] uppercase m-0">
            CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - TỒN QUẦY BAR
          </h2>
        </div>

        {/* Header Info */}
        <div className="flex justify-between items-center text-xs sm:text-sm font-medium text-slate-700 mb-3 border-b border-slate-200 pb-2">
          <span>
            <strong>Ngày:</strong> {inventoryDate}
          </span>
          <span>
            <strong>Giờ xuất:</strong> {exportTime}
          </span>
          <span>
            <strong>Mặt hàng:</strong> {items.length} món
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto touch-pan-x">
          <table className="w-full border-collapse text-xs sm:text-sm text-[#334155]">
            <thead>
              <tr className="bg-[#f8fafc] text-[#2c3e50]">
                <th className="border border-[#cbd5e1] py-2 px-1.5 text-center w-10 font-semibold">STT</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-28 font-semibold">Nhóm</th>
                <th className="border border-[#cbd5e1] py-2 px-3 text-left font-semibold">Tên NVL</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-14 font-semibold">ĐVT</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold">Tồn đầu</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold">Nhập hàng</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold">Xuất hàng</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold text-purple-700">Điều chuyển</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold text-rose-700">Hư hỏng</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold text-slate-900">Tồn cuối</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-24 font-semibold text-emerald-700">Đã sử dụng</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-16 font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {groupedData.map(([catName, groupItems]) => {
                return groupItems.map((item, idxInGroup) => {
                  globalIndex++;
                  const closing = Number(item.closing_stock) || 0;
                  const used = Number(item.opening_stock) + Number(item.in_stock)
                    - Number(item.out_stock) - Number(item.transfer_out || 0)
                    - Number(item.damaged || 0) - closing;
                  const isFirstInGroup = idxInGroup === 0;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#f1f5f9] transition-colors"
                    >
                      {/* STT */}
                      <td className="border border-[#cbd5e1] py-1 px-1.5 text-center font-mono text-slate-500">
                        {globalIndex}
                      </td>

                      {/* Nhóm (rowspan for entire group) */}
                      {isFirstInGroup && (
                        <td
                          rowSpan={groupItems.length}
                          className="border border-[#cbd5e1] py-2 px-2 text-center font-semibold text-[#d35400] bg-[#fffaf0] align-middle uppercase text-xs"
                        >
                          {catName}
                        </td>
                      )}

                      {/* Tên NVL */}
                      <td className="border border-[#cbd5e1] py-1.5 px-3 font-medium text-slate-800">
                        {item.name}
                      </td>

                      {/* ĐVT */}
                      <td className="border border-[#cbd5e1] py-1 px-1.5 text-center text-slate-600">
                        {item.unit}
                      </td>

                      {/* Tồn Đầu (Inline input) */}
                      <td className="border border-[#cbd5e1] py-0.5 px-1 text-center bg-transparent">
                        <input
                          type="number"
                          step="any"
                          defaultValue={item.opening_stock}
                          key={`open-${item.id}-${item.opening_stock}`}
                          onBlur={e => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val !== Number(item.opening_stock)) {
                              handleInlineChange(item, 'opening_stock', val);
                            }
                          }}
                          className="w-full text-center py-1 px-0.5 text-xs sm:text-sm font-medium bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                          placeholder="0"
                        />
                      </td>

                      {/* Nhập Hàng (Inline input) */}
                      <td className="border border-[#cbd5e1] py-0.5 px-1 text-center">
                        <input
                          type="number"
                          step="any"
                          defaultValue={Number(item.in_stock) > 0 ? item.in_stock : ''}
                          key={`in-${item.id}-${item.in_stock}`}
                          onBlur={e => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val !== Number(item.in_stock)) {
                              handleInlineChange(item, 'in_stock', val);
                            }
                          }}
                          className="w-full text-center py-1 px-0.5 text-xs sm:text-sm font-medium text-blue-700 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                          placeholder="—"
                        />
                      </td>

                      {/* Xuất Hàng (Inline input) */}
                      <td className="border border-[#cbd5e1] py-0.5 px-1 text-center">
                        <input
                          type="number"
                          step="any"
                          defaultValue={Number(item.out_stock) > 0 ? item.out_stock : ''}
                          key={`out-${item.id}-${item.out_stock}`}
                          onBlur={e => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val !== Number(item.out_stock)) {
                              handleInlineChange(item, 'out_stock', val);
                            }
                          }}
                          className="w-full text-center py-1 px-0.5 text-xs sm:text-sm font-medium text-rose-700 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                          placeholder="—"
                        />
                      </td>

                      {/* Điều Chuyển (Inline input) */}
                      <td className="border border-[#cbd5e1] py-0.5 px-1 text-center">
                        <input
                          type="number"
                          step="any"
                          defaultValue={Number(item.transfer_out) > 0 ? item.transfer_out : ''}
                          key={`tr-${item.id}-${item.transfer_out}`}
                          onBlur={e => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val !== Number(item.transfer_out || 0)) {
                              handleInlineChange(item, 'transfer_out', val);
                            }
                          }}
                          className="w-full text-center py-1 px-0.5 text-xs sm:text-sm font-medium text-purple-700 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-400 rounded"
                          placeholder="—"
                        />
                      </td>

                      {/* Hư Hỏng (Inline input) */}
                      <td className="border border-[#cbd5e1] py-0.5 px-1 text-center">
                        <input
                          type="number"
                          step="any"
                          defaultValue={Number(item.damaged) > 0 ? item.damaged : ''}
                          key={`dam-${item.id}-${item.damaged}`}
                          onBlur={e => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val !== Number(item.damaged)) {
                              handleInlineChange(item, 'damaged', val);
                            }
                          }}
                          className="w-full text-center py-1 px-0.5 text-xs sm:text-sm font-medium text-amber-700 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                          placeholder="—"
                        />
                      </td>

                      {/* Tồn Cuối - Nhập liệu thủ công */}
                      <td className="border border-[#cbd5e1] py-0.5 px-1 text-center bg-slate-50/60">
                        <input
                          type="number"
                          step="any"
                          defaultValue={closing}
                          key={`cl-${item.id}-${item.closing_stock}`}
                          onBlur={e => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val !== closing) {
                              handleInlineChange(item, 'closing_stock', val);
                            }
                          }}
                          className="w-full text-center py-1 px-0.5 text-xs sm:text-sm font-bold text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 rounded"
                          placeholder="0"
                        />
                      </td>

                      {/* Đã Sử Dụng (Tự động tính) */}
                      <td className="border border-[#cbd5e1] py-1 px-2 text-center font-semibold text-emerald-700 bg-emerald-50/40">
                        {used >= 0 ? used.toFixed(used % 1 === 0 ? 0 : 2) : <span className="text-rose-500">{used.toFixed(2)}</span>}
                      </td>

                      {/* Thao tác */}
                      <td className="border border-[#cbd5e1] py-1 px-1.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1 text-slate-400 hover:text-blue-600 transition cursor-pointer"
                            title="Sửa thông tin"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => {
                                if (confirm(`Xóa "${item.name}"?`)) {
                                  onDeleteItem(item.id);
                                }
                              }}
                              className="p-1 text-slate-300 hover:text-rose-600 transition cursor-pointer"
                              title="Xóa (Chỉ Admin)"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                });
              })}
            </tbody>

            {/* Total Row */}
            <tfoot>
              <tr className="bg-[#f8fafc] text-[#2c3e50] font-bold border-t-2 border-[#cbd5e1]">
                <td colSpan={4} className="border border-[#cbd5e1] py-2 px-3 text-center uppercase">
                  TỔNG CỘNG
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center font-bold">
                  {totalOpening}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center text-blue-700 font-bold">
                  {totalIn}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center text-rose-700 font-bold">
                  {totalOut}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center text-purple-700 font-bold">
                  {totalTransfer}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center text-amber-700 font-bold">
                  {totalDamaged}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-2 text-center font-black text-slate-900 bg-slate-100">
                  {totalClosing}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-2 text-center font-black text-emerald-700 bg-emerald-50">
                  {totalUsed.toFixed(totalUsed % 1 === 0 ? 0 : 2)}
                </td>
                <td className="border border-[#cbd5e1]"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-800">
                {editingItem ? 'Chỉnh Sửa Mặt Hàng' : 'Thêm Mặt Hàng'}
              </h3>
              <button
                onClick={handleClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nhóm Mặt Hàng *
                </label>
                <input
                  type="text"
                  required
                  placeholder="CÀ PHÊ, TRÀ, BỘT, SỮA, SYRUP..."
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 uppercase font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tên Nguyên Vật Liệu *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Đơn Vị Tính *
                </label>
                <input
                  type="text"
                  required
                  placeholder="kg, hộp, ml, chai..."
                  value={unit}
                  onChange={e => setUnit(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 font-medium"
                />
              </div>

              {/* Số lượng: 2 hàng x 3 cột */}
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1 text-center">Tồn Đầu</label>
                    <input type="number" step="any" value={openingStock}
                      onChange={e => setOpeningStock(parseFloat(e.target.value) || 0)}
                      className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-medium" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-blue-700 mb-1 text-center">Nhập</label>
                    <input type="number" step="any" value={inStock}
                      onChange={e => setInStock(parseFloat(e.target.value) || 0)}
                      className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-medium text-blue-700" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-rose-700 mb-1 text-center">Xuất</label>
                    <input type="number" step="any" value={outStock}
                      onChange={e => setOutStock(parseFloat(e.target.value) || 0)}
                      className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-medium text-rose-700" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-purple-700 mb-1 text-center">Điều chuyển</label>
                    <input type="number" step="any" value={transferOut}
                      onChange={e => setTransferOut(parseFloat(e.target.value) || 0)}
                      className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-medium text-purple-700" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-amber-700 mb-1 text-center">Hỏng</label>
                    <input type="number" step="any" value={damaged}
                      onChange={e => setDamaged(parseFloat(e.target.value) || 0)}
                      className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-medium text-amber-700" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-800 mb-1 text-center">Tồn Cuối</label>
                    <input type="number" step="any" value={closingStock}
                      onChange={e => setClosingStock(parseFloat(e.target.value) || 0)}
                      className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-bold text-slate-900" />
                  </div>
                </div>
              </div>

              {/* Đã sử dụng (auto-tính) */}
              <div className="p-2.5 bg-emerald-50 rounded-lg flex items-center justify-between text-xs border border-emerald-200">
                <span className="font-semibold text-emerald-800">Đã Sử Dụng (tự tính):</span>
                <span className="font-bold text-sm text-emerald-900">
                  {openingStock + inStock - outStock - transferOut - damaged - closingStock} {unit}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[#2c3e50] text-white hover:bg-[#1a252f] rounded-lg transition shadow-xs cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingItem ? 'Lưu' : 'Thêm'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
