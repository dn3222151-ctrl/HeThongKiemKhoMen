import * as XLSX from 'xlsx';
import { WarehouseNVLItem, BarNVLItem, BakeryStorageItem, BakeryBarItem } from '../types';
import { logActivity } from '../services/dataService';

const formatExportDate = (dateStr: string) => {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
};

const formatCurrentTimestamp = () => {
  const now = new Date();
  const time = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('vi-VN');
  return `${time} ngày ${date}`;
};

// 1. KHO TỔNG NVL
export const exportWarehouseNVLToExcel = async (
  items: WarehouseNVLItem[],
  date: string,
  exporterName: string
) => {
  const rows: any[] = [];

  rows.push(['MÈN &CAFE PHAN ĐÌNH PHÙNG']);
  rows.push(['CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - TỒN KHO TỔNG (NGUYÊN VẬT LIỆU)']);
  rows.push([`Ngày kiểm kê: ${formatExportDate(date)}`, '', `Người xuất: ${exporterName}`, '', `Giờ xuất: ${formatCurrentTimestamp()}`]);
  rows.push([]);

  rows.push([
    'STT',
    'Nhóm NVL',
    'Tên Nguyên Vật Liệu',
    'Đơn Vị Tính',
    'Tồn Đầu',
    'Nhập Hàng',
    'Xuất Hàng',
    'Tồn Cuối',
    'Ghi Chú',
    'Người Cập Nhật',
  ]);

  let sumOpening = 0;
  let sumIn = 0;
  let sumOut = 0;
  let sumClosing = 0;

  items.forEach((item, index) => {
    sumOpening += Number(item.opening_stock) || 0;
    sumIn += Number(item.in_stock) || 0;
    sumOut += Number(item.out_stock) || 0;
    sumClosing += Number(item.closing_stock) || 0;

    rows.push([
      index + 1,
      item.category,
      item.name,
      item.unit,
      Number(item.opening_stock) || 0,
      Number(item.in_stock) || 0,
      Number(item.out_stock) || 0,
      Number(item.closing_stock) || 0,
      item.notes || '',
      item.updated_by_name || '',
    ]);
  });

  rows.push([
    'TỔNG CỘNG',
    '',
    `Số lượng: ${items.length} mặt hàng`,
    '',
    sumOpening,
    sumIn,
    sumOut,
    sumClosing,
    '',
    '',
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 22 },
    { wch: 38 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 28 },
    { wch: 22 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Kho Tong NVL');
  const filename = `Men_KhoTong_${date}.xlsx`;
  XLSX.writeFile(workbook, filename);

  await logActivity({
    action: 'EXPORT_EXCEL',
    target_module: 'warehouse_nvl',
    target_name: filename,
    inventory_date: date,
    details: `Xuất file Excel Kho Tổng ngày ${date} (${items.length} mặt hàng)`,
  });
};

// 2. TỒN QUẦY BAR (Chuẩn biểu mẫu ảnh 1)
export const exportBarNVLToExcel = async (
  items: BarNVLItem[],
  date: string,
  exporterName: string
) => {
  const rows: any[] = [];

  rows.push(['MÈN &CAFE PHAN ĐÌNH PHÙNG']);
  rows.push(['CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - TỒN QUẬY BAR']);
  rows.push([`Ngày kiểm kê: ${formatExportDate(date)}`, '', `Người xuất: ${exporterName}`, '', `Giờ xuất: ${formatCurrentTimestamp()}`]);
  rows.push([]);

  rows.push([
    'STT',
    'Nhóm NVL',
    'Tên Nguyên Vật Liệu Bar',
    'Đơn Vị Tính',
    'Tồn Đầu',
    'Nhập Hàng',
    'Xuất Hàng (Pha Chế)',
    'Tồn Cuối',
    'Ghi Chú',
    'Người Cập Nhật',
  ]);

  let sumOpening = 0;
  let sumIn = 0;
  let sumOut = 0;
  let sumClosing = 0;

  items.forEach((item, index) => {
    sumOpening += Number(item.opening_stock) || 0;
    sumIn += Number(item.in_stock) || 0;
    sumOut += Number(item.out_stock) || 0;
    sumClosing += Number(item.closing_stock) || 0;

    rows.push([
      index + 1,
      item.category,
      item.name,
      item.unit,
      Number(item.opening_stock) || 0,
      Number(item.in_stock) || 0,
      Number(item.out_stock) || 0,
      Number(item.closing_stock) || 0,
      item.notes || '',
      item.updated_by_name || '',
    ]);
  });

  rows.push([
    'TỔNG CỘNG',
    '',
    `Số lượng: ${items.length} mặt hàng`,
    '',
    sumOpening,
    sumIn,
    sumOut,
    sumClosing,
    '',
    '',
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 22 },
    { wch: 38 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 28 },
    { wch: 22 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Ton Quay Bar');
  const filename = `Men_TonQuayBar_${date}.xlsx`;
  XLSX.writeFile(workbook, filename);

  await logActivity({
    action: 'EXPORT_EXCEL',
    target_module: 'bar_nvl',
    target_name: filename,
    inventory_date: date,
    details: `Xuất file Excel Tồn Quầy Bar ngày ${date} (${items.length} mặt hàng)`,
  });
};

// 3. TỒN KHO BÁNH (Chuẩn biểu mẫu ảnh 2 "TỒN KHO")
export const exportBakeryStorageToExcel = async (
  items: BakeryStorageItem[],
  date: string,
  exporterName: string
) => {
  const rows: any[] = [];

  rows.push(['MÈN &CAFE PHAN ĐÌNH PHÙNG']);
  rows.push(['CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - TỒN KHO (BÁNH KHO TRỮ & TỦ MÁT)']);
  rows.push([`Ngày kiểm kê: ${formatExportDate(date)}`, '', `Người xuất: ${exporterName}`, '', `Giờ xuất: ${formatCurrentTimestamp()}`]);
  rows.push([]);

  rows.push([
    'STT',
    'TÊN BÁNH',
    'ĐƠN VỊ TÍNH',
    'TỒN ĐẦU',
    'NHẬP HÀNG',
    'XUẤT TỦ MÁT L1 (kèm giờ)',
    'XUẤT TỦ MÁT L2 (kèm giờ)',
    'TỒN CUỐI',
    'Ghi Chú',
    'Người Cập Nhật',
  ]);

  let sumOpening = 0;
  let sumIn = 0;
  let sumL1 = 0;
  let sumL2 = 0;
  let sumClosing = 0;

  items.forEach((item, index) => {
    sumOpening += Number(item.opening_stock) || 0;
    sumIn += Number(item.in_stock) || 0;
    sumL1 += Number(item.out_cooler_l1) || 0;
    sumL2 += Number(item.out_cooler_l2) || 0;
    sumClosing += Number(item.closing_stock) || 0;

    const outL1Str = Number(item.out_cooler_l1) > 0 ? `${item.out_cooler_l1}${item.out_cooler_l1_time ? ` (${item.out_cooler_l1_time})` : ''}` : '0';
    const outL2Str = Number(item.out_cooler_l2) > 0 ? `${item.out_cooler_l2}${item.out_cooler_l2_time ? ` (${item.out_cooler_l2_time})` : ''}` : '0';

    rows.push([
      index + 1,
      item.name,
      item.unit,
      Number(item.opening_stock) || 0,
      Number(item.in_stock) || 0,
      outL1Str,
      outL2Str,
      Number(item.closing_stock) || 0,
      item.notes || '',
      item.updated_by_name || '',
    ]);
  });

  rows.push([
    'TỔNG CỘNG',
    `Số lượng: ${items.length} loại bánh`,
    '',
    sumOpening,
    sumIn,
    sumL1,
    sumL2,
    sumClosing,
    '',
    '',
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 35 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 26 },
    { wch: 26 },
    { wch: 14 },
    { wch: 28 },
    { wch: 22 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Ton Kho Banh');
  const filename = `Men_TonKhoBanh_${date}.xlsx`;
  XLSX.writeFile(workbook, filename);

  await logActivity({
    action: 'EXPORT_EXCEL',
    target_module: 'bakery_storage',
    target_name: filename,
    inventory_date: date,
    details: `Xuất file Excel Tồn Kho Bánh ngày ${date} (${items.length} loại bánh)`,
  });
};

// 4. BAR BÁNH (Chuẩn biểu mẫu ảnh 2 "BAR BÁNH - BÁO CÁO XUẤT NHẬP TỒN BÁNH HÀNG NGÀY")
export const exportBakeryBarToExcel = async (
  items: BakeryBarItem[],
  date: string,
  exporterName: string
) => {
  const rows: any[] = [];

  rows.push(['MÈN &CAFE PHAN ĐÌNH PHÙNG']);
  rows.push(['CỬA HÀNG MÈN SỐ 2 PHAN ĐÌNH PHÙNG - BAR BÁNH']);
  rows.push(['BÁO CÁO XUẤT NHẬP TỒN BÁNH HÀNG NGÀY']);
  rows.push([`Ngày kiểm kê: ${formatExportDate(date)}`, '', `Người xuất: ${exporterName}`, '', `Giờ xuất: ${formatCurrentTimestamp()}`]);
  rows.push([]);

  rows.push([
    'STT',
    'TÊN BÁNH',
    'ĐƠN VỊ TÍNH',
    'TỒN ĐẦU',
    'NHẬP HÀNG (từ tủ mát)',
    'SỐ LƯỢNG BÁN CA SÁNG',
    'SỐ LƯỢNG BÁN CA CHIỀU',
    'TỒN CUỐI',
    'Ghi Chú',
    'Người Cập Nhật',
  ]);

  let sumOpening = 0;
  let sumIn = 0;
  let sumMorning = 0;
  let sumAfternoon = 0;
  let sumClosing = 0;

  items.forEach((item, index) => {
    sumOpening += Number(item.opening_stock) || 0;
    sumIn += Number(item.in_stock) || 0;
    sumMorning += Number(item.sales_morning) || 0;
    sumAfternoon += Number(item.sales_afternoon) || 0;
    sumClosing += Number(item.closing_stock) || 0;

    rows.push([
      index + 1,
      item.name,
      item.unit,
      Number(item.opening_stock) || 0,
      Number(item.in_stock) || 0,
      Number(item.sales_morning) || 0,
      Number(item.sales_afternoon) || 0,
      Number(item.closing_stock) || 0,
      item.notes || '',
      item.updated_by_name || '',
    ]);
  });

  rows.push([
    'TỔNG CỘNG',
    `Số lượng: ${items.length} loại bánh`,
    '',
    sumOpening,
    sumIn,
    sumMorning,
    sumAfternoon,
    sumClosing,
    '',
    '',
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 35 },
    { wch: 14 },
    { wch: 14 },
    { wch: 24 },
    { wch: 24 },
    { wch: 24 },
    { wch: 14 },
    { wch: 28 },
    { wch: 22 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Bar Banh');
  const filename = `Men_BarBanh_${date}.xlsx`;
  XLSX.writeFile(workbook, filename);

  await logActivity({
    action: 'EXPORT_EXCEL',
    target_module: 'bakery_bar',
    target_name: filename,
    inventory_date: date,
    details: `Xuất file Excel Bar Bánh ngày ${date} (${items.length} loại bánh)`,
  });
};
