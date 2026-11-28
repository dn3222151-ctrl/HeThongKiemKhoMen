import { toPng } from 'html-to-image';
import { logActivity } from '../services/dataService';

export const exportReportToImage = async (
  elementId: string,
  filename: string,
  moduleName: 'warehouse_nvl' | 'bar_nvl' | 'bakery_storage' | 'bakery_bar',
  inventoryDate: string
) => {
  const node = document.getElementById(elementId);
  if (!node) {
    alert('Không tìm thấy khung dữ liệu để chụp ảnh!');
    return;
  }

  try {
    // Chụp toàn bộ thẻ chứa với pixelRatio: 2 để ảnh cực kỳ sắc nét trên điện thoại và máy tính
    const dataUrl = await toPng(node, {
      quality: 0.98,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();

    await logActivity({
      action: 'EXPORT_IMAGE',
      target_module: moduleName,
      target_name: filename,
      inventory_date: inventoryDate,
      details: `Tải ảnh báo cáo gửi Zalo: ${filename}`,
    });
  } catch (error) {
    console.error('Lỗi khi xuất ảnh báo cáo:', error);
    alert('Đã xảy ra lỗi khi tạo ảnh. Vui lòng thử lại!');
  }
};
