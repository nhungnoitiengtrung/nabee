# 🐝 Nabee — Game Nuôi Linh Thú Học Chữ Hán

Phát triển bởi **Nhung nói tiếng Trung** (TikTok & Facebook: **`@Nhungnoitiengtrung`**).

- **Trang chơi trực tiếp**: `https://nhungnoitiengtrung.github.io/nabee/`
- **Trang kiểm tra chứng nhận / Voucher**: `https://nhungnoitiengtrung.github.io/nabee/verify.html`
- **Chính sách quyền riêng tư**: `https://nhungnoitiengtrung.github.io/nabee/privacy.html`

## Tính năng nổi bật (v1.0)
- **Học chữ Hán theo khoa học trí nhớ (Leitner 5-Box + Box 6 duy trì 75 ngày)**: Hỗ trợ **Phồn thể ↔ Giản thể**, **Pinyin**, **Chú âm Đài Loan (注音)**, giọng đọc chậm `0.8x` và cơ chế **Tiêu hóa chữ** (8 từ/giờ, 10 từ/ngày theo giờ Việt Nam UTC+7) giúp nhớ sâu không quá tải.
- **Thế giới bản đồ 2D vẽ tay**: **Mặc Viên Cổ Tự ↔ Vân Đỉnh Thư Viện**, **Mặc Long 6 cấp tiến hóa**, hiệu ứng hạt Canvas 2D thuần, viên chữ vàng (ôn SRS) / viên ngọc (từ mới) và cổng dịch chuyển `✦`.
- **Hệ thống 6 NPC & 5 chương cốt truyện**: Cô Nhung (Nabee), Trưởng Lão Nghiên Mực, Đào Hoa Tiên Tử, Thi Tiên Lý Bạch, Cầm Thánh Bá Nha (có hộp nhạc MP3 + thoại hài hước) và Mặc Hương Quận Chúa.
- **Nhiệm vụ phụ, Tủ Ngoại Trang & Ghost Pets**: 6 nhiệm vụ hành trình mở khóa 3 hào quang phát sáng + 2 danh hiệu cho Mặc Long, cùng linh thú bạn học đi dạo cổ vũ trên bản đồ.
- **Đấu Trường Boss HSK/TOCFL & Xác thực ECDSA P-256**: Thi khảo hạch tính HP Boss / số tim, xuất mã chứng nhận `NBC1` và hỗ trợ xác thực voucher ký số `NBV1` tại `verify.html`.
- **Offline-First & Đồng bộ đám mây tùy chọn**: Chơi ngay không cần đăng nhập, có chuỗi sao lưu có checksum chống mất dữ liệu iOS, và sẵn sàng bật Google OAuth + Supabase khi cần.

## Hướng dẫn vận hành nhanh cho Nhung nói tiếng Trung

### 1. Thêm từ vựng mới (không cần sửa code)
1. Tạo file mới trong `content/core/items/` (ví dụ `hsk1_p03.json`) theo mẫu `hsk1_p01.json`.
2. Thêm đường dẫn `"items/hsk1_p03.json"` vào `itemFiles` trong `content/core/pack.json`.
3. Chạy `npm run check` rồi đẩy lên GitHub — hệ thống tự đánh mã hash chống cache cũ.

### 2. Thêm file MP3 phát âm từ & bài hát Lý Bạch / Bá Nha
- **Phát âm từ vựng**: đặt file tại `content/core/audio/vocab/<itemId>.mp3` (ví dụ `w_hsk1_shui.mp3`).
- **Bài hát NPC**: đặt file tại:
  - `content/core/audio/songs/ly_bach_tinh_da_tu.mp3`
  - `content/core/audio/songs/ba_nha_cao_son.mp3`
- Chạy `npm run build:site` để kiểm tra `audio-manifest.json` tự nhận diện file MP3.

### 3. Bật đồng bộ Google + Supabase (tùy chọn)
- Chạy SQL khởi tạo trong `supabase/migrations/001_init.sql` (xem hướng dẫn chi tiết tại `supabase/README.md`).
- Điền `supabase.url` và `supabase.anonKey` vào `content/core/config.json` (tuyệt đối **không** đưa `service_role` hay private key vào repo).

### 4. Kiểm thử tự động
```bash
npm run check      # Kiểm tra kiến trúc 5 lớp, JSON Schema, unit test JS & Python
npm run build:site # Đóng gói thư mục _site cho GitHub Pages
```
