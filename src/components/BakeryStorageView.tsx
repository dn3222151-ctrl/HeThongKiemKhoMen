import React, { useState } from 'react';
import { BakeryStorageItem } from '../types';
import { Edit3, Trash2, X, Save } from 'lucide-react';

interface BakeryStorageViewProps {
  items: BakeryStorageItem[];
  onSaveItem: (item: Omit<BakeryStorageItem, 'id' | 'closing_stock' | 'created_at' | 'updated_at'>, id?: string) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  canDelete: boolean;
  isAdmin: boolean;
  inventoryDate: string;
  isAddModalOpen?: boolean;
  onCloseAddModal?: () => void;
}

export const BakeryStorageView: React.FC<BakeryStorageViewProps> = ({
  items,
  onSaveItem,
  onDeleteItem,
  isAdmin,
  inventoryDate,
  isAddModalOpen = false,
  onCloseAddModal,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BakeryStorageItem | null>(null);

  // Form states
  const [category, setCategory] = useState('Bánh Lạnh');
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('Cái');
  const [openingStock, setOpeningStock] = useState<number>(0);
  const [inStock, setInStock] = useState<number>(0);
  const [outCoolerL1, setOutCoolerL1] = useState<number>(0);
  const [outCoolerL1Time, setOutCoolerL1Time] = useState<string>('08:30');
  const [outCoolerL2, setOutCoolerL2] = useState<number>(0);
  const [outCoolerL2Time, setOutCoolerL2Time] = useState<string>('14:30');
  const [damaged, setDamaged] = useState<number>(0);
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

  // Statistics
  const totalOpening = items.reduce((acc, i) => acc + (Number(i.opening_stock) || 0), 0);
  const totalIn = items.reduce((acc, i) => acc + (Number(i.in_stock) || 0), 0);
  const totalOutL1 = items.reduce((acc, i) => acc + (Number(i.out_cooler_l1) || 0), 0);
  const totalOutL2 = items.reduce((acc, i) => acc + (Number(i.out_cooler_l2) || 0), 0);
  const totalDamaged = items.reduce((acc, i) => acc + (Number(i.damaged) || 0), 0);
  const totalClosing = items.reduce((acc, i) => acc + (Number(i.closing_stock) || 0), 0);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setCategory('Bánh Lạnh');
    setName('');
    setUnit('Cái');
    setOpeningStock(0);
    setInStock(0);
    setOutCoolerL1(0);
    setOutCoolerL1Time('08:30');
    setOutCoolerL2(0);
    setOutCoolerL2Time('14:30');
    setDamaged(0);
    setNotes('');
    setModalOpen(true);
  };

  const handleOpenEdit = (item: BakeryStorageItem) => {
    setEditingItem(item);
    setCategory(item.category);
    setName(item.name);
    setUnit(item.unit);
    setOpeningStock(Number(item.opening_stock) || 0);
    setInStock(Number(item.in_stock) || 0);
    setOutCoolerL1(Number(item.out_cooler_l1) || 0);
    setOutCoolerL1Time(item.out_cooler_l1_time || '08:30');
    setOutCoolerL2(Number(item.out_cooler_l2) || 0);
    setOutCoolerL2Time(item.out_cooler_l2_time || '14:30');
    setDamaged(Number(item.damaged) || 0);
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
      alert('Vui lòng nhập tên bánh');
      return;
    }

    const open = Number(openingStock) || 0;
    const inS = Number(inStock) || 0;
    const l1 = Number(outCoolerL1) || 0;
    const l2 = Number(outCoolerL2) || 0;
    const dam = Number(damaged) || 0;

    await onSaveItem(
      {
        inventory_date: inventoryDate,
        category: category.trim() || 'Bánh',
        name: name.trim(),
        unit: unit.trim() || 'Cái',
        opening_stock: open,
        in_stock: inS,
        out_cooler_l1: l1,
        out_cooler_l1_time: outCoolerL1Time,
        out_cooler_l2: l2,
        out_cooler_l2_time: outCoolerL2Time,
        damaged: dam,
        notes: notes.trim(),
      },
      editingItem ? editingItem.id : undefined
    );

    handleClose();
  };

  // Inline Fast Editing
  const handleInlineChange = async (
    item: BakeryStorageItem,
    field: 'opening_stock' | 'in_stock' | 'out_cooler_l1' | 'out_cooler_l1_time' | 'out_cooler_l2' | 'out_cooler_l2_time' | 'damaged' | 'notes',
    value: any
  ) => {
    const updated = {
      inventory_date: item.inventory_date,
      category: item.category,
      name: item.name,
      unit: item.unit,
      opening_stock: field === 'opening_stock' ? parseFloat(value) || 0 : Number(item.opening_stock) || 0,
      in_stock: field === 'in_stock' ? parseFloat(value) || 0 : Number(item.in_stock) || 0,
      out_cooler_l1: field === 'out_cooler_l1' ? parseFloat(value) || 0 : Number(item.out_cooler_l1) || 0,
      out_cooler_l1_time: field === 'out_cooler_l1_time' ? value : item.out_cooler_l1_time || '',
      out_cooler_l2: field === 'out_cooler_l2' ? parseFloat(value) || 0 : Number(item.out_cooler_l2) || 0,
      out_cooler_l2_time: field === 'out_cooler_l2_time' ? value : item.out_cooler_l2_time || '',
      damaged: field === 'damaged' ? parseFloat(value) || 0 : Number(item.damaged) || 0,
      notes: field === 'notes' ? value : item.notes || '',
    };
    await onSaveItem(updated, item.id);
  };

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
            CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - TỒN KHO BÁNH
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
            <strong>Loại bánh:</strong> {items.length} món
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto touch-pan-x">
          <table className="w-full border-collapse text-xs sm:text-sm text-[#334155]">
            <thead>
              <tr className="bg-[#f8fafc] text-[#2c3e50]">
                <th className="border border-[#cbd5e1] py-2 px-1.5 text-center w-10 font-semibold">STT</th>
                <th className="border border-[#cbd5e1] py-2 px-3 text-left font-semibold">Tên Bánh</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-14 font-semibold">ĐVT</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold">Tồn đầu</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold">Nhập hàng</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-36 font-semibold">Xuất tủ L1 (giờ)</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-36 font-semibold">Xuất tủ L2 (giờ)</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-18 font-semibold text-rose-700">Hư hỏng</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-20 font-semibold text-slate-900">Tồn cuối</th>
                <th className="border border-[#cbd5e1] py-2 px-2 text-center w-16 font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const closing = Number(item.closing_stock);
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#f1f5f9] transition-colors"
                  >
                    <td className="border border-[#cbd5e1] py-1 px-1.5 text-center font-mono text-slate-500">
                      {index + 1}
                    </td>

                    <td className="border border-[#cbd5e1] py-1.5 px-3 font-medium text-slate-800">
                      {item.name}
                    </td>

                    <td className="border border-[#cbd5e1] py-1 px-1.5 text-center text-slate-600">
                      {item.unit}
                    </td>

                    {/* Tồn Đầu (Inline input) */}
                    <td className="border border-[#cbd5e1] py-0.5 px-1 text-center">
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

                    {/* Xuất L1 (Số lượng + Giờ) */}
                    <td className="border border-[#cbd5e1] py-0.5 px-1 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          step="any"
                          defaultValue={Number(item.out_cooler_l1) > 0 ? item.out_cooler_l1 : ''}
                          key={`l1-${item.id}-${item.out_cooler_l1}`}
                          onBlur={e => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val !== Number(item.out_cooler_l1)) {
                              handleInlineChange(item, 'out_cooler_l1', val);
                            }
                          }}
                          className="w-10 text-center py-1 text-xs sm:text-sm font-medium text-slate-800 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none rounded"
                          placeholder="—"
                        />
                        <span className="text-slate-300">/</span>
                        <input
                          type="time"
                          defaultValue={item.out_cooler_l1_time || ''}
                          key={`time1-${item.id}-${item.out_cooler_l1_time}`}
                          onBlur={e => {
                            if (e.target.value !== item.out_cooler_l1_time) {
                              handleInlineChange(item, 'out_cooler_l1_time', e.target.value);
                            }
                          }}
                          className="w-16 py-0.5 text-[11px] font-mono text-slate-600 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none rounded cursor-pointer"
                        />
                      </div>
                    </td>

                    {/* Xuất L2 (Số lượng + Giờ) */}
                    <td className="border border-[#cbd5e1] py-0.5 px-1 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          step="any"
                          defaultValue={Number(item.out_cooler_l2) > 0 ? item.out_cooler_l2 : ''}
                          key={`l2-${item.id}-${item.out_cooler_l2}`}
                          onBlur={e => {
                            const val = parseFloat(e.target.value) || 0;
                            if (val !== Number(item.out_cooler_l2)) {
                              handleInlineChange(item, 'out_cooler_l2', val);
                            }
                          }}
                          className="w-10 text-center py-1 text-xs sm:text-sm font-medium text-slate-800 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none rounded"
                          placeholder="—"
                        />
                        <span className="text-slate-300">/</span>
                        <input
                          type="time"
                          defaultValue={item.out_cooler_l2_time || ''}
                          key={`time2-${item.id}-${item.out_cooler_l2_time}`}
                          onBlur={e => {
                            if (e.target.value !== item.out_cooler_l2_time) {
                              handleInlineChange(item, 'out_cooler_l2_time', e.target.value);
                            }
                          }}
                          className="w-16 py-0.5 text-[11px] font-mono text-slate-600 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none rounded cursor-pointer"
                        />
                      </div>
                    </td>

                    {/* Hư Hỏng */}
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
                        className="w-full text-center py-1 px-0.5 text-xs sm:text-sm font-medium text-rose-700 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 rounded"
                        placeholder="—"
                      />
                    </td>

                    {/* Tồn Cuối (Auto calculated) */}
                    <td className="border border-[#cbd5e1] py-1 px-2 text-center font-bold text-slate-900 bg-slate-50/60">
                      {closing}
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
              })}
            </tbody>

            {/* Total Row matching Photo 2 */}
            <tfoot>
              <tr className="bg-[#f8fafc] text-[#2c3e50] font-bold border-t-2 border-[#cbd5e1]">
                <td colSpan={3} className="border border-[#cbd5e1] py-2 px-3 text-center uppercase">
                  TỔNG CỘNG
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center font-bold">
                  {totalOpening}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center text-blue-700 font-bold">
                  {totalIn}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center font-bold text-slate-700">
                  {totalOutL1}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center font-bold text-slate-700">
                  {totalOutL2}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-1 text-center text-rose-700 font-bold">
                  {totalDamaged}
                </td>
                <td className="border border-[#cbd5e1] py-2 px-2 text-center font-black text-slate-900 bg-slate-100">
                  {totalClosing}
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
                {editingItem ? 'Chỉnh Sửa Bánh Kho' : 'Thêm Bánh Mới'}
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
                  Tên Bánh *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Đơn Vị Tính *
                  </label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={e => setUnit(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nhóm Bánh
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1 text-center">
                    Tồn Đầu
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={openingStock}
                    onChange={e => setOpeningStock(parseFloat(e.target.value) || 0)}
                    className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-blue-700 mb-1 text-center">
                    Nhập Thêm
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={inStock}
                    onChange={e => setInStock(parseFloat(e.target.value) || 0)}
                    className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-medium text-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-rose-700 mb-1 text-center">
                    Hư Hỏng
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={damaged}
                    onChange={e => setDamaged(parseFloat(e.target.value) || 0)}
                    className="w-full px-1.5 py-1 text-center bg-white border border-slate-200 rounded font-medium text-rose-700"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                <div className="text-[11px] font-semibold text-slate-700 uppercase">
                  Xuất Tủ Mát (Kèm Giờ)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Số lượng L1</label>
                    <input
                      type="number"
                      step="any"
                      value={outCoolerL1}
                      onChange={e => setOutCoolerL1(parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-center font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Giờ L1</label>
                    <input
                      type="time"
                      value={outCoolerL1Time}
                      onChange={e => setOutCoolerL1Time(e.target.value)}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-center font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Số lượng L2</label>
                    <input
                      type="number"
                      step="any"
                      value={outCoolerL2}
                      onChange={e => setOutCoolerL2(parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-center font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Giờ L2</label>
                    <input
                      type="time"
                      value={outCoolerL2Time}
                      onChange={e => setOutCoolerL2Time(e.target.value)}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded text-center font-mono"
                    />
                  </div>
                </div>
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
