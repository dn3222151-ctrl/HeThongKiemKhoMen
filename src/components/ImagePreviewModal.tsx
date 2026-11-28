import React, { useState } from 'react';
import { X, Share2, Download, Check, Sparkles, AlertCircle } from 'lucide-react';

interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  filename: string;
  file?: File;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  filename,
  file,
}) => {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  if (!isOpen || !imageUrl) return null;

  const isIOS =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

  // Thử chia sẻ qua Web Share API (native trên iPhone / Android)
  const handleShare = async () => {
    setSharing(true);
    try {
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: filename,
          text: 'Báo cáo kiểm kê - Mèn & Cafe Phan Đình Phùng',
          files: [file],
        });
        setSharing(false);
        return;
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        console.warn('Lỗi chia sẻ file:', e);
      }
    }

    // Nếu không chia sẻ được file, thử tải xuống trực tiếp
    handleDownload();
    setSharing(false);
  };

  const handleDownload = () => {
    try {
      const a = document.createElement('a');
      a.href = imageUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error('Lỗi tải ảnh:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#284935] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E8D8C4]" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#FAF6F0] leading-tight">
                Ảnh Báo Cáo Đã Sẵn Sàng
              </h3>
              <p className="text-[11px] text-[#C6DFC9] leading-tight truncate max-w-[240px] sm:max-w-md">
                {filename}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-[#1f3b2a] transition cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hướng dẫn dành riêng cho iPhone & Mobile */}
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200/80 text-amber-900 text-xs flex items-start gap-2 shrink-0">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            {isIOS ? (
              <span>
                <strong>Dành cho iPhone:</strong> Nhấn nút <strong>"Chia Sẻ / Lưu Ảnh"</strong> bên dưới để lưu vào ứng dụng Ảnh hoặc gửi Zalo. Bạn cũng có thể <strong>nhấn giữ trực tiếp vào ảnh 1-2 giây</strong> rồi chọn <em>"Lưu vào Ảnh"</em>.
              </span>
            ) : (
              <span>
                Bấm <strong>"Chia Sẻ / Lưu Ảnh"</strong> để gửi thẳng qua Zalo/Telegram hoặc bấm <strong>"Tải File Xuống"</strong> để lưu về máy.
              </span>
            )}
          </div>
        </div>

        {/* Image Preview Area */}
        <div className="flex-1 overflow-auto p-3 sm:p-5 bg-slate-100/80 flex items-center justify-center min-h-[260px]">
          <img
            src={imageUrl}
            alt="Báo cáo kiểm kê"
            className="max-w-full h-auto object-contain rounded-lg shadow-md border border-slate-300 select-all"
          />
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="text-[11px] text-slate-500 hidden sm:block">
            Mèn &Cafe Phan Đình Phùng - Kiểm Kê Kho
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {/* Nút Chia Sẻ / Lưu Ảnh (Tối ưu cho iPhone / Zalo) */}
            <button
              onClick={handleShare}
              disabled={sharing}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#284935] hover:bg-[#1e3828] text-[#FAF6F0] transition shadow-md shadow-[#284935]/25 cursor-pointer active:scale-95"
            >
              <Share2 className="w-4 h-4 text-[#E8D8C4]" />
              <span>{isIOS ? 'Chia Sẻ / Lưu Vào Ảnh' : 'Chia Sẻ Ảnh (Zalo / Mail)'}</span>
            </button>

            {/* Nút Tải File Xuống */}
            <button
              onClick={handleDownload}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition cursor-pointer active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Đã Tải!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-slate-600" />
                  <span>Tải File PNG</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
