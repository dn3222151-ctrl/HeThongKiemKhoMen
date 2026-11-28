import { toBlob } from 'html-to-image';
import { logActivity } from '../services/dataService';

export interface ExportReportResult {
  success: boolean;
  blobUrl?: string;
  file?: File;
  filename: string;
  error?: string;
}

export const exportReportToImage = async (
  elementId: string,
  filename: string,
  moduleName: 'warehouse_nvl' | 'bar_nvl' | 'bakery_storage' | 'bakery_bar',
  inventoryDate: string
): Promise<ExportReportResult> => {
  const node = document.getElementById(elementId);
  if (!node) {
    alert('Không tìm thấy khung dữ liệu để chụp ảnh!');
    return { success: false, filename, error: 'Element not found' };
  }

  try {
    // 1. Đồng bộ các giá trị trong ô input vào thuộc tính DOM để html-to-image chụp đúng giá trị
    const inputs = node.querySelectorAll<HTMLInputElement>('input');
    inputs.forEach(input => {
      input.setAttribute('value', input.value);
    });

    // 2. Tính toán độ rộng thực tế của bảng để không bị cắt bớt cột khi chụp trên màn hình điện thoại
    const table = node.querySelector('table');
    const fullWidth = table ? Math.max(table.scrollWidth + 48, 1050) : Math.max(node.scrollWidth, 1050);

    // 3. Sử dụng toBlob với pixelRatio 1.5 vừa siêu nét vừa không vượt quá giới hạn bộ nhớ của iOS Safari
    const blob = await toBlob(node, {
      quality: 0.95,
      pixelRatio: 1.5,
      backgroundColor: '#ffffff',
      cacheBust: true,
      width: fullWidth,
      style: {
        width: `${fullWidth}px`,
        maxWidth: 'none',
        overflow: 'visible',
      },
    });

    if (!blob) {
      throw new Error('Không thể tạo file ảnh từ giao diện');
    }

    const file = new File([blob], filename, { type: 'image/png' });
    const blobUrl = URL.createObjectURL(blob);

    // 4. Nếu hỗ trợ Web Share API (đặc biệt trên iPhone / iPad), thử mở menu chia sẻ native
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: filename,
          text: 'Báo cáo kiểm kê - Mèn & Cafe Phan Đình Phùng',
          files: [file],
        });
      } catch (shareErr: any) {
        // Nếu người dùng hủy hoặc bấm đóng menu chia sẻ thì không coi là lỗi
        if (shareErr.name !== 'AbortError') {
          console.warn('Web Share API error:', shareErr);
        }
      }
    } else {
      // Trên máy tính PC hoặc trình duyệt hỗ trợ thẻ download
      try {
        const link = document.createElement('a');
        link.download = filename;
        link.href = blobUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (dlErr) {
        console.warn('Fallback download error:', dlErr);
      }
    }

    // 5. Ghi log hoạt động
    await logActivity({
      action: 'EXPORT_IMAGE',
      target_module: moduleName,
      target_name: filename,
      inventory_date: inventoryDate,
      details: `Xuất ảnh báo cáo gửi Zalo: ${filename}`,
    });

    return {
      success: true,
      blobUrl,
      file,
      filename,
    };
  } catch (error: any) {
    console.error('Lỗi khi xuất ảnh báo cáo:', error);
    alert('Không thể tạo ảnh báo cáo: ' + (error.message || 'Lỗi xử lý hình ảnh'));
    return {
      success: false,
      filename,
      error: error.message,
    };
  }
};
