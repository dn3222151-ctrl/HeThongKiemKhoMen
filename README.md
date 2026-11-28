# 🌿 MÈN &CAFE PHAN ĐÌNH PHÙNG - CỬA HÀNG SỐ 2
## HỆ THỐNG QUẢN LÝ & KIỂM KÊ KHO HÀNG NGÀY (SỔ BAR & SỔ KHO BÁNH)

Hệ thống web chuyên nghiệp được thiết kế theo đúng nhận diện thương hiệu và biểu mẫu sổ sách kiểm kê thực tế của **Mèn - Trà & Cà Phê (Cửa Hàng Số 2 Phan Đình Phùng)**:
- 🟢 **Tone màu thương hiệu:** Xanh rừng nguyên bản (`#284935` / `#376348`) kết hợp kem ấm (`#FAF6F0` / `#E8D8C4`).
- ⚡ **Luân chuyển tồn kho tự động:** Tồn cuối ngày hôm trước tự động trở thành tồn đầu ngày hôm sau.
- 📸 **Xuất ảnh báo cáo Zalo tức thì:** Tự động gắn **Giờ xuất thực tế (Giờ/phút)** để gửi báo cáo mỗi tối.
- 📊 **Xuất file Excel (.xlsx):** Chuẩn biểu mẫu sổ kiểm kê quầy bar và kho bánh.
- ☁️ **Kết nối Supabase & Deploy Vercel:** Đồng bộ dữ liệu đa thiết bị (Máy tính thu ngân, iPad quầy bar, điện thoại nhân viên).

---

## 📑 MỤC LỤC
1. [Tài Khoản Đăng Nhập & Phân Quyền](#1-tài-khoản-đăng-nhập--phân-quyền)
2. [Hướng Dẫn Cấu Hình Supabase Cloud (Chi Tiết A-Z)](#2-hướng-dẫn-cấu-hình-supabase-cloud-chi-tiết-a-z)
3. [Hướng Dẫn Deploy Lên Vercel (Miễn Phí 100%)](#3-hướng-dẫn-deploy-lên-vercel-miễn-phí-100)
4. [Khởi Chạy & Thử Nghiệm Tại Máy Cá Nhân](#4-khởi-chạy--thử-nghiệm-tại-máy-cá-nhân)
5. [Quy Tắc Vận Hành 4 Phân Hệ Kho](#5-quy-tắc-vận-hành-4-phân-hệ-kho)

---

## 1. 👥 TÀI KHOẢN ĐĂNG NHẬP & PHÂN QUYỀN

Hệ thống phân tách quyền hạn rõ ràng nhằm bảo đảm dữ liệu kho an toàn:

| Tài khoản | Mật khẩu | Quyền hạn |
|---|---|---|
| **`admin`** | **`admin123`** | **Quản Trị Viên:** Xem và chỉnh sửa số lượng cả 4 kho; quyền thêm/sửa/xóa mặt hàng; xem toàn bộ **Nhật ký nhập liệu (Audit Log)**; xem **Nhật ký đăng nhập**; tạo và quản lý tài khoản nhân viên. |
| **`nhanvien`** | **`123456`** | **Nhân Viên Quán:** Nhập và chỉnh sửa số lượng tồn đầu, nhập, xuất của **cả 4 kho**; **không** được xóa mặt hàng; **ẩn hoàn toàn** mục Log và Quản lý tài khoản. |

*(Trên màn hình đăng nhập có sẵn 2 nút bấm nhanh để trải nghiệm ngay)*.

---

## 2. ⚡ HƯỚNG DẪN CẤU HÌNH SUPABASE CLOUD (CHI TIẾT A-Z)

Khi chưa có mạng hoặc chưa cấu hình Supabase, hệ thống tự động lưu trên máy (LocalStorage). Khi bạn cấu hình Supabase, tất cả điện thoại và máy tính sẽ đồng bộ chung dữ liệu tức thời 24/7.

### Bước 2.1: Tạo Project trên Supabase
1. Truy cập [https://supabase.com](https://supabase.com) và đăng nhập (hoặc đăng ký bằng tài khoản Google/GitHub).
2. Nhấn nút **"New project"**.
3. Điền các thông tin:
   - **Name:** `men-cafe-inventory` (hoặc tên tùy thích).
   - **Database Password:** Đặt mật khẩu an toàn và lưu lại.
   - **Region:** Chọn `Southeast Asia (Singapore)` để có tốc độ truy cập nhanh nhất tại Việt Nam.
4. Bấm **"Create new project"** và đợi 1-2 phút để Supabase tạo database.

### Bước 2.2: Khởi tạo Cơ Sở Dữ Liệu bằng SQL Editor
1. Trong thanh menu bên trái của Supabase, nhấp vào biểu tượng **SQL Editor**.
2. Nhấn **"New query"**.
3. Mở file [supabase_schema.sql](./supabase_schema.sql) trong thư mục dự án này, copy toàn bộ nội dung và dán vào ô SQL Editor.
4. Nhấn nút **"Run"** (hoặc tổ hợp phím `Ctrl + Enter`).
5. Kết quả báo `Success. No rows returned` nghĩa là toàn bộ 7 bảng dữ liệu, phân quyền bảo mật RLS và tài khoản mẫu đã được tạo thành công!

### Bước 2.3: Lấy API URL và Anon Key
1. Nhấp vào biểu tượng bánh răng **Project Settings** (ở góc dưới cùng bên trái thanh menu Supabase).
2. Chọn mục **API** (nằm dưới mục Configuration).
3. Tại đây bạn sẽ thấy 2 thông số quan trọng:
   - **Project URL:** Ví dụ `https://xyzcompany.supabase.co`
   - **Project API keys > `anon` `public`:** Chuỗi ký tự bắt đầu bằng `eyJhbGci...`

### Bước 2.4: Lưu vào file `.env` (Khi chạy trên máy tính)
Tại thư mục gốc dự án `d:\KiemKho`:
1. Tạo một file tên là `.env` (bằng cách copy từ file `.env.example`).
2. Dán 2 thông số đã lấy ở Bước 2.3 vào file:
   ```env
   VITE_SUPABASE_URL=https://xyzcompany.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xyz...
   ```
3. Lưu file lại. Giờ đây hệ thống sẽ tự động đọc dữ liệu từ Supabase Cloud.

---

## 3. 🚀 HƯỚNG DẪN DEPLOY LÊN VERCEL (MIỄN PHÍ 100%)

Vercel cho phép bạn đưa website lên internet có chứng chỉ bảo mật HTTPS hoàn toàn miễn phí, nhân viên chỉ cần mở đường link trên điện thoại hoặc máy tính bảng là dùng được.

### Cách 1: Deploy qua GitHub (Khuyên Dùng)

#### Bước 3.1: Đưa mã nguồn lên GitHub
1. Mở Terminal / PowerShell tại thư mục `d:\KiemKho`:
   ```bash
   git init
   git add .
   git commit -m "Khoi tao he thong quan ly kho Men Cafe Phan Dinh Phung"
   ```
2. Tạo một repository mới trên GitHub (ví dụ: `men-cafe-inventory`).
3. Đẩy code lên GitHub:
   ```bash
   git remote add origin https://github.com/<tai-khoan-cua-ban>/men-cafe-inventory.git
   git branch -M main
   git push -u origin main
   ```

#### Bước 3.2: Kết nối và Deploy trên Vercel
1. Truy cập [https://vercel.com](https://vercel.com) và đăng nhập bằng tài khoản GitHub của bạn.
2. Tại bảng điều khiển Vercel, nhấn **"Add New..."** -> chọn **"Project"**.
3. Chọn repository `men-cafe-inventory` vừa đẩy lên và bấm **"Import"**.
4. Trong mục **Environment Variables**, bấm mở rộng và thêm 2 biến đã lấy ở Supabase:
   - **Key:** `VITE_SUPABASE_URL` | **Value:** `https://xyzcompany.supabase.co`
   - **Key:** `VITE_SUPABASE_ANON_KEY` | **Value:** `eyJhbGciOiJIUzI1NiIsInR5cCI...`
   - Bấm nút **Add** cho từng biến.
5. Nhấn nút **"Deploy"**.
6. Đợi khoảng 40 giây, Vercel sẽ cấp cho bạn một đường link chính thức (ví dụ: `https://men-cafe-inventory.vercel.app`).
7. **Hoàn tất!** Giờ bạn có thể gửi link này cho nhân viên quán sử dụng hàng ngày trên điện thoại và máy tính.

---

## 4. 💻 KHỞI CHẠY & THỬ NGHIỆM TẠI MÁY CÁ NHÂN

Nếu muốn chạy thử nghiệm trực tiếp trên máy tính:

```bash
# 1. Cài đặt các thư viện (chỉ cần chạy lần đầu)
npm install

# 2. Khởi chạy server phát triển
npm run dev
```

Mở trình duyệt truy cập: **`http://localhost:5173`**

Để đóng gói bản Production:
```bash
npm run build
```

---

## 5. 📦 QUY TẮC VẬN HÀNH 4 PHÂN HỆ KHO

### 1. Tồn Quầy Bar
- **Mặt hàng:** Cà phê hạt pha máy, Cà phê bột pha phin, Shan Lài, Shan Hồng Trà Mật, Shan Oolong, Trà gạo rang, Bột Matcha Nhật, Bột cheese, Sữa đặc Ngôi Sao Phương Nam, Sữa tươi thanh trùng, Whipping Cream, Syrup Torani, Monin, Cốt hoa quả, Hạt điều, Trân châu,...
- **Công thức:** `Tồn Cuối = Tồn Đầu + Nhập Hàng - Xuất Hàng - Hư Hỏng`
- **Tính năng nổi bật:** Hiển thị STT, Tên nhóm (gộp hàng theo nhóm chuẩn biểu mẫu), Đơn vị tính, ô nhập số trực tiếp cực nhanh.

### 2. Tồn Kho Tổng NVL
- Quản lý lượng nguyên vật liệu nhập trữ tại kho trung tâm của quán.
- Tự động luân chuyển tồn kho và tổng hợp số liệu hàng ngày.

### 3. Tồn Kho Bánh (Kho Trữ & Tủ Mát)
- **Mặt hàng:** Brownies chocolate tam giác, Tiramisu, Passion chanh leo, Red Velvet, Black Forest, Matcha Creamy, Burnt cheese, Sừng bò hạnh nhân, Sừng bò kim sa,...
- **Công thức:** `Tồn Cuối = Tồn Đầu + Nhập - Xuất Tủ Mát L1 - Xuất Tủ Mát L2 - Hư Hỏng`
- Cho phép nhập giờ xuất tủ mát (ví dụ: `15h`, `08:30`, `14:30`) đúng thực tế ca làm việc.

### 4. Bar Bánh (Quầy Bán Ca Sáng & Chiều)
- Báo cáo xuất nhập tồn và doanh số bán bánh hàng ngày tại quầy thu ngân.
- **Công thức:** `Tồn Cuối = Tồn Đầu + Nhập (từ tủ mát) - Bán Ca Sáng - Bán Ca Chiều - Hư Hỏng`

### 5. Tính Năng Báo Cáo Zalo (Tải Ảnh) & Xuất Excel
- **Tải Ảnh Báo Cáo (Tối ưu 100% cho iPhone & Android):** Nhấp vào nút **"Tải Ảnh Báo Cáo"** (màu xanh rừng thương hiệu). Hệ thống tự động căn chỉnh toàn bộ độ rộng các cột và đóng dấu **Giờ xuất thực tế (ví dụ: `19:05`)**:
  - *Trên iPhone / iPad:* Tự động kích hoạt bảng chia sẻ iOS (Share Sheet) để nhân viên bấm gửi ngay vào nhóm **Zalo / Telegram** hoặc chọn **"Lưu hình ảnh"** vào thư viện Photos; kèm theo popup xem trước ảnh sắc nét cho phép **nhấn giữ vào ảnh 1 giây để lưu**.
  - *Trên máy tính / Android:* Tự động tải file ảnh PNG chất lượng cao về máy.
- **Xuất Excel:** Xuất file `.xlsx` định dạng chuẩn có đầy đủ thông tin ngày, giờ xuất và tổng cộng số lượng.

---

*Hệ thống được tối ưu hóa giao diện chống nhảy zoom trên Safari iPhone và Google Chrome Android.*
