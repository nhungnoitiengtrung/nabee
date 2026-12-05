# Hướng Dẫn Thiết Lập Supabase Cho Nabee (Giai Đoạn 2)

## 1. Tạo dự án & chạy SQL khởi tạo
1. Tạo 1 dự án miễn phí trên [Supabase](https://supabase.com) (tên gợi ý: `nabee-prod`, vùng **Singapore** cho tốc độ nhanh nhất ở Việt Nam).
2. Vào **SQL Editor → New query**, dán toàn bộ nội dung file `supabase/migrations/001_init.sql` và bấm **Run**.

## 2. Cấu hình Google OAuth (Đăng nhập bằng Gmail)
1. Trên **Google Cloud Console** → *APIs & Services → Credentials → Create OAuth client ID (Web application)*:
   - **Authorized JavaScript origins:** `https://nhungnoitiengtrung.github.io` và `http://localhost:5500`
   - **Authorized redirect URIs:** `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
2. Trên **Supabase Dashboard** → *Authentication → Providers → Google*: bật Google, dán `Client ID` và `Client Secret`.
3. Trên **Supabase Dashboard** → *Authentication → URL Configuration*:
   - **Site URL:** `https://nhungnoitiengtrung.github.io/nabee/`
   - **Redirect URLs:** thêm `https://nhungnoitiengtrung.github.io/nabee/**` và `http://localhost:5500/**`.

## 3. Lấy 2 khóa công khai (An toàn để đặt trong `content/core/config.json`)
Vào **Project Settings → API** lấy:
- `Project URL` (`https://<PROJECT_REF>.supabase.co`)
- `anon public` key *(tuyệt đối KHÔNG dùng `service_role` key trong frontend)*.
