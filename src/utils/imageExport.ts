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
  const originalNode = document.getElementById(elementId);
  if (!originalNode) {
    alert('Không tìm thấy khung dữ liệu để chụp ảnh!');
    return { success: false, filename, error: 'Element not found' };
  }

  // Tạo container ẩn để render bản clone với kích thước chuẩn Desktop (1050px)
  // Giúp ảnh xuất ra trên điện thoại không bị ép nhỏ hoặc bị cắt cụt cột!
  const TARGET_WIDTH = 1050;
  const offscreenContainer = document.createElement('div');
  offscreenContainer.style.position = 'fixed';
  offscreenContainer.style.left = '-9999px';
  offscreenContainer.style.top = '0';
  offscreenContainer.style.width = `${TARGET_WIDTH}px`;
  offscreenContainer.style.backgroundColor = '#ffffff';
  offscreenContainer.style.zIndex = '-9999';
  offscreenContainer.style.overflow = 'visible';

  // Clone node
  const clone = originalNode.cloneNode(true) as HTMLElement;

  try {
    // 1. Định dạng kích thước chuẩn cho khung báo cáo
    clone.style.width = `${TARGET_WIDTH}px`;
    clone.style.minWidth = `${TARGET_WIDTH}px`;
    clone.style.maxWidth = `${TARGET_WIDTH}px`;
    clone.style.padding = '28px 32px';
    clone.style.boxSizing = 'border-box';
    clone.style.backgroundColor = '#ffffff';
    clone.style.borderRadius = '0';
    clone.style.border = 'none';
    clone.style.boxShadow = 'none';

    // 2. Mở rộng tất cả các thẻ cuộn overflow bên trong để hiển thị 100% bảng
    clone.querySelectorAll('.overflow-x-auto, .overflow-auto').forEach(el => {
      const hEl = el as HTMLElement;
      hEl.style.overflow = 'visible';
      hEl.style.width = '100%';
      hEl.style.maxWidth = 'none';
    });

    // 3. Đảm bảo thẻ table chiếm đủ 100% chiều rộng
    const table = clone.querySelector('table');
    if (table) {
      table.style.width = '100%';
      table.style.minWidth = '100%';
      table.style.tableLayout = 'auto';

      // 4. Bỏ cột "Thao tác" (nút Sửa / Xóa) trên ảnh báo cáo
      // Trong ảnh gửi Zalo không cần hiện cột nút bấm này
      const theadThs = table.querySelectorAll('thead tr th');
      if (theadThs.length > 0) {
        const lastTh = theadThs[theadThs.length - 1];
        if (lastTh.textContent?.includes('Thao tác')) {
          lastTh.remove();

          // Xóa cột cuối của từng dòng trong tbody
          table.querySelectorAll('tbody tr').forEach(tr => {
            const tds = tr.querySelectorAll('td');
            if (tds.length > 0) {
              tds[tds.length - 1].remove();
            }
          });

          // Xóa cột cuối của tfoot nếu có
          table.querySelectorAll('tfoot tr').forEach(tr => {
            const tds = tr.querySelectorAll('td');
            if (tds.length > 0) {
              tds[tds.length - 1].remove();
            }
          });
        }
      }
    }

    // 5. Thay thế tất cả các thẻ <input> bằng chữ số <span> in đậm sắc nét
    // Tránh việc trình duyệt điện thoại (iOS Safari) hiển thị viền ô input bị mờ hoặc lệch
    const originalInputs = originalNode.querySelectorAll<HTMLInputElement>('input');
    const cloneInputs = clone.querySelectorAll<HTMLInputElement>('input');

    cloneInputs.forEach((cloneInput, idx) => {
      const orig = originalInputs[idx];
      const val = orig ? orig.value.trim() : cloneInput.value.trim();

      const span = document.createElement('span');
      span.textContent = val && val !== '0' ? val : (cloneInput.placeholder === '—' ? '—' : (val === '0' ? '0' : '0'));
      span.style.fontWeight = '600';
      span.style.fontSize = '13.5px';
      span.style.display = 'block';
      span.style.textAlign = 'center';
      span.style.lineHeight = '1.4';

      // Giữ nguyên màu sắc theo loại số liệu
      const classStr = cloneInput.className || '';
      if (classStr.includes('text-blue')) {
        span.style.color = '#1d4ed8'; // Nhập hàng: xanh dương
      } else if (classStr.includes('text-rose')) {
        span.style.color = '#be123c'; // Xuất/Hư hỏng: đỏ
      } else if (classStr.includes('text-amber')) {
        span.style.color = '#b45309'; // Hư hỏng: hổ phách
      } else {
        span.style.color = '#0f172a'; // Màu mặc định
      }

      cloneInput.parentElement?.replaceChild(span, cloneInput);
    });

    // 6. Gắn clone vào container trên DOM để html-to-image render chính xác font và layout
    offscreenContainer.appendChild(clone);
    document.body.appendChild(offscreenContainer);

    // Chờ 60ms để trình duyệt layout lại toàn bộ DOM offscreen
    await new Promise(resolve => setTimeout(resolve, 60));

    // 7. Tạo ảnh chất lượng cao 2x retina
    const blob = await toBlob(clone, {
      quality: 0.98,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      cacheBust: true,
      width: TARGET_WIDTH,
      style: {
        width: `${TARGET_WIDTH}px`,
        maxWidth: `${TARGET_WIDTH}px`,
        overflow: 'visible',
      },
    });

    // Dọn dẹp DOM offscreen ngay sau khi render xong
    if (document.body.contains(offscreenContainer)) {
      document.body.removeChild(offscreenContainer);
    }

    if (!blob) {
      throw new Error('Không thể tạo file ảnh từ giao diện');
    }

    const file = new File([blob], filename, { type: 'image/png' });
    const blobUrl = URL.createObjectURL(blob);

    // 8. Tự động gọi bảng chia sẻ gốc trên iPhone/iPad (Web Share API)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: filename,
          text: 'Báo cáo kiểm kê - Mèn & Cafe Phan Đình Phùng',
          files: [file],
        });
      } catch (shareErr: any) {
        if (shareErr.name !== 'AbortError') {
          console.warn('Web Share API error:', shareErr);
        }
      }
    } else {
      // Trên máy tính: tự động tải xuống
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

    // 9. Ghi log hoạt động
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
    if (document.body.contains(offscreenContainer)) {
      document.body.removeChild(offscreenContainer);
    }
    console.error('Lỗi khi xuất ảnh báo cáo:', error);
    alert('Không thể tạo ảnh báo cáo: ' + (error.message || 'Lỗi xử lý hình ảnh'));
    return {
      success: false,
      filename,
      error: error.message,
    };
  }
};
